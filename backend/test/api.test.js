'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { Pool } = require('pg');
const { createApp } = require('../lib/app');
const { createPool, migrate } = require('../lib/db');
const { hashPassword } = require('../lib/auth');
const catalog = require('../lib/catalog');
const { loadConfig } = require('../lib/config');

// Las pruebas necesitan una base PostgreSQL de PRUEBA (nunca la de producción):
//   TEST_DATABASE_URL=postgres://usuario:clave@localhost:5432/drusa_test npm test
// Cada ejecución crea un schema temporal propio y lo elimina al terminar.
const TEST_URL = process.env.TEST_DATABASE_URL;
const skip = TEST_URL ? false : 'Define TEST_DATABASE_URL para ejecutar las pruebas de integración.';

let server, base, db, admin, token;
const schemaName = `test_${crypto.randomBytes(6).toString('hex')}`;
const config = {
  ...loadConfig({ AUTH_SECRET: 'a'.repeat(40), SHIPPING_FLAT_CLP: '3990', FREE_SHIPPING_OVER_CLP: '50000', DATABASE_URL: TEST_URL || '' }),
  pgOptions: `-c search_path=${schemaName}`,
  poolMax: 8,
  loginLimit: { windowMs: 60000, max: 1000 },
  orderLimit: { windowMs: 60000, max: 1000 },
};
const q = (sql, params) => db.query(sql, params).then(r => r.rows);

const api = async (method, url, body, headers = {}) => {
  const res = await fetch(base + url, {
    method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, json, headers: res.headers };
};
const auth = () => ({ Authorization: `Bearer ${token}` });
const customer = { name: 'Ana Pérez', email: 'Ana@Example.com' };
const shippingAddress = { address: 'Av. Siempre Viva 123', commune: 'Quilicura', region: 'Metropolitana' };
const stockOf = async id => (await api('GET', '/api/admin/products', null, auth())).json.products.flatMap(p => p.variants).find(v => v.id === id).stock;

before(async () => {
  if (skip) return;
  admin = createPool({ ...config, pgOptions: undefined, poolMax: 1 });
  await admin.query(`CREATE SCHEMA ${schemaName}`);
  db = createPool(config);
  await migrate(db);
  await migrate(db); // el esquema es idempotente
  await catalog.seedCatalog(db, catalog.readFrontendCatalog(config.productsFile), { stock: 5 });
  await db.query('INSERT INTO Administrador (correo, contrasena_hash) VALUES ($1, $2)', ['admin@drusa.cl', hashPassword('clave-super-segura')]);
  ({ server } = createApp(config, db));
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 30000 });
after(async () => {
  if (skip) return;
  await new Promise(r => server.close(r));
  await db.end();
  await admin.query(`DROP SCHEMA ${schemaName} CASCADE`);
  await admin.end();
});

test('health y catálogo con variantes estables', { skip }, async () => {
  assert.equal((await api('GET', '/api/health')).json.status, 'ok');
  const { json } = await api('GET', '/api/products');
  assert.equal(json.products.length, 5);
  assert.equal(json.products.flatMap(p => p.variants).length, 14 + 3 + 6 + 3 + 6);
  const aura = json.products.find(p => p.id === 'aura');
  assert.deepEqual(Object.keys(aura.variants[0]).sort(), ['aroma', 'id', 'imageUrl', 'inStock', 'priceCLP', 'size', 'stock']);
  assert.equal(aura.variants[0].priceCLP, 9900);
  assert.equal((await api('GET', '/api/products?category=Velas')).json.products.length, 1);
});

test('re-sembrar no cambia ids ni pisa stock', { skip }, async () => {
  const sql = 'SELECT COUNT(*)::int n, MAX(id_variante)::int m, SUM(stock_actual)::int s FROM Variante';
  const [before] = await q(sql);
  const r = await catalog.seedCatalog(db, catalog.readFrontendCatalog(config.productsFile), { stock: 99 });
  assert.equal(r.variantsInserted, 0);
  assert.deepEqual((await q(sql))[0], before);
});

test('pedido: precios del servidor, despacho y descuento de stock', { skip }, async () => {
  const res = await api('POST', '/api/orders', {
    items: [{ variantId: 1, quantity: 2 }, { variantId: 1, quantity: 1 }, { variantId: 2, quantity: 1 }],
    customer, shippingAddress, priceCLP: 1, totalCLP: 1, // el cliente no puede fijar precios
  });
  assert.equal(res.status, 201);
  assert.equal(res.json.subtotalCLP, 3 * 9900 + 14000);
  assert.equal(res.json.shippingCLP, 3990);
  assert.equal(res.json.totalCLP, 3 * 9900 + 14000 + 3990);
  assert.equal(res.json.paymentStatus, 'Pendiente');
  assert.equal(res.json.items.length, 2); // variantes repetidas se fusionan
  assert.equal((await q('SELECT stock_actual s FROM Variante WHERE id_variante = 1'))[0].s, 2);
  assert.equal((await q('SELECT email_cliente e FROM Pedido WHERE id_pedido = $1', [res.json.orderId]))[0].e, 'ana@example.com');
});

test('despacho gratis sobre el umbral configurado', { skip }, async () => {
  const res = await api('POST', '/api/orders', { items: [{ variantId: 2, quantity: 4 }], customer, shippingAddress });
  assert.equal(res.status, 201);
  assert.equal(res.json.subtotalCLP, 56000);
  assert.equal(res.json.shippingCLP, 0);
  assert.equal(res.json.totalCLP, 56000);
});

test('sin stock: 409 y no descuenta nada (transacción)', { skip }, async () => {
  const before = (await q('SELECT stock_actual s FROM Variante WHERE id_variante = 20'))[0].s;
  const res = await api('POST', '/api/orders', { items: [{ variantId: 20, quantity: 1 }, { variantId: 4, quantity: 99 }], customer, shippingAddress });
  assert.equal(res.status, 409);
  assert.equal(res.json.error.code, 'STOCK_CONFLICT');
  assert.equal(res.json.error.details[0].code, 'OUT_OF_STOCK');
  assert.equal((await q('SELECT stock_actual s FROM Variante WHERE id_variante = 20'))[0].s, before);
});

test('ids fuera de rango de enteros no rompen el servidor', { skip }, async () => {
  const res = await api('POST', '/api/orders', { items: [{ variantId: 99999999999, quantity: 1 }], customer, shippingAddress });
  assert.equal(res.status, 400);
});

test('variante inexistente → 409 VARIANT_UNAVAILABLE', { skip }, async () => {
  const res = await api('POST', '/api/orders', { items: [{ variantId: 9999, quantity: 1 }], customer, shippingAddress });
  assert.equal(res.status, 409);
  assert.equal(res.json.error.details[0].code, 'VARIANT_UNAVAILABLE');
});

test('validación de entrada', { skip }, async () => {
  const bad = [
    { items: [], customer, shippingAddress },
    { items: [{ variantId: 1, quantity: 0 }], customer, shippingAddress },
    { items: [{ variantId: 1.5, quantity: 1 }], customer, shippingAddress },
    { items: [{ variantId: 1, quantity: 1 }], customer: { name: 'A', email: 'no-es-correo' }, shippingAddress },
    { items: [{ variantId: 1, quantity: 1 }], customer, shippingAddress: { address: '', commune: 'X', region: 'Y' } },
  ];
  for (const body of bad) {
    const res = await api('POST', '/api/orders', body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(res.json.error.code, 'VALIDATION_ERROR');
  }
  const notJson = await fetch(base + '/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{roto' });
  assert.equal(notJson.status, 400);
  const wrongType = await fetch(base + '/api/orders', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' });
  assert.equal(wrongType.status, 415);
});

test('admin: login y protección de rutas', { skip }, async () => {
  assert.equal((await api('GET', '/api/admin/orders')).status, 401);
  assert.equal((await api('GET', '/api/admin/orders', null, { Authorization: 'Bearer basura' })).status, 401);
  assert.equal((await api('POST', '/api/admin/login', { email: 'admin@drusa.cl', password: 'incorrecta' })).status, 401);
  assert.equal((await api('POST', '/api/admin/login', { email: 'nadie@drusa.cl', password: 'x' })).status, 401);
  const ok = await api('POST', '/api/admin/login', { email: 'ADMIN@drusa.cl', password: 'clave-super-segura' });
  assert.equal(ok.status, 200);
  token = ok.json.token;
  const list = await api('GET', '/api/admin/orders', null, auth());
  assert.equal(list.status, 200);
  assert.ok(list.json.total >= 2);
  assert.equal((await api('GET', '/api/admin/orders/1', null, auth())).json.items.length, 2);
});

test('admin: token expirado o firmado con otra clave se rechaza', { skip }, async () => {
  const { signToken } = require('../lib/auth');
  const expired = signToken({ sub: 1, exp: Date.now() - 1000 }, config.authSecret);
  const forged = signToken({ sub: 1, exp: Date.now() + 60000 }, 'otra-clave'.repeat(4));
  for (const t of [expired, forged]) assert.equal((await api('GET', '/api/admin/orders', null, { Authorization: `Bearer ${t}` })).status, 401);
});

test('admin: cancelar devuelve stock y bloquea cambios posteriores', { skip }, async () => {
  const stockBefore = await stockOf(1);
  const created = await api('POST', '/api/orders', { items: [{ variantId: 1, quantity: 1 }], customer, shippingAddress });
  assert.equal(created.status, 201);
  assert.equal(await stockOf(1), stockBefore - 1);
  const paid = await api('PATCH', `/api/admin/orders/${created.json.orderId}`, { estadoPago: 'Pagado', estadoPedido: 'Preparando' }, auth());
  assert.equal(paid.json.paymentStatus, 'Pagado');
  const cancelled = await api('PATCH', `/api/admin/orders/${created.json.orderId}`, { estadoPedido: 'Cancelado' }, auth());
  assert.equal(cancelled.json.status, 'Cancelado');
  assert.equal(await stockOf(1), stockBefore);
  const again = await api('PATCH', `/api/admin/orders/${created.json.orderId}`, { estadoPedido: 'Cancelado' }, auth());
  assert.equal(again.status, 409);
  assert.equal(await stockOf(1), stockBefore); // no se repone dos veces
  assert.equal((await api('PATCH', `/api/admin/orders/${created.json.orderId}`, { estadoPedido: 'Inventado' }, auth())).status, 400);
  assert.equal((await api('PATCH', '/api/admin/orders/99999', { estadoPedido: 'Entregado' }, auth())).status, 404);
});

test('admin: editar variante (precio/stock) y alerta de stock crítico', { skip }, async () => {
  const res = await api('PATCH', '/api/admin/variants/5', { priceCLP: 15000, stock: 1 }, auth());
  assert.equal(res.status, 200);
  assert.equal(res.json.priceCLP, 15000);
  assert.equal(res.json.lowStock, true);
  const low = await api('GET', '/api/admin/low-stock', null, auth());
  assert.ok(low.json.variants.some(v => v.id === 5));
  assert.equal((await api('PATCH', '/api/admin/variants/5', { priceCLP: -1 }, auth())).status, 400);
  assert.equal((await api('PATCH', '/api/admin/variants/5', {}, auth())).status, 400);
  assert.equal((await api('PATCH', '/api/admin/variants/9999', { stock: 3 }, auth())).status, 404);
  // variante desactivada no aparece en la tienda ni se puede comprar
  await api('PATCH', '/api/admin/variants/6', { active: false }, auth());
  const pub = (await api('GET', '/api/products')).json.products.flatMap(p => p.variants);
  assert.ok(!pub.some(v => v.id === 6));
  assert.equal((await api('POST', '/api/orders', { items: [{ variantId: 6, quantity: 1 }], customer, shippingAddress })).status, 409);
});

test('pedidos cruzados en simultáneo no se bloquean entre sí (sin interbloqueo)', { skip }, async () => {
  await api('PATCH', '/api/admin/variants/8', { stock: 50 }, auth());
  await api('PATCH', '/api/admin/variants/9', { stock: 50 }, auth());
  const calls = Array.from({ length: 20 }, (_, i) => api('POST', '/api/orders', {
    items: i % 2 ? [{ variantId: 8, quantity: 1 }, { variantId: 9, quantity: 1 }] : [{ variantId: 9, quantity: 1 }, { variantId: 8, quantity: 1 }],
    customer, shippingAddress }));
  const results = await Promise.all(calls);
  assert.ok(results.every(r => r.status === 201), JSON.stringify(results.filter(r => r.status !== 201).map(r => r.json)));
  assert.equal(await stockOf(8), 30);
  assert.equal(await stockOf(9), 30);
});

test('cancelaciones simultáneas devuelven el stock una sola vez', { skip }, async () => {
  const before = await stockOf(10);
  const o = await api('POST', '/api/orders', { items: [{ variantId: 10, quantity: 2 }], customer, shippingAddress });
  const rs = await Promise.all(Array.from({ length: 4 }, () => api('PATCH', `/api/admin/orders/${o.json.orderId}`, { estadoPedido: 'Cancelado' }, auth())));
  assert.equal(rs.filter(r => r.status === 200).length, 1);
  assert.equal(await stockOf(10), before);
});

test('la fecha del pedido sale en ISO 8601 UTC', { skip }, async () => {
  const list = await api('GET', '/api/admin/orders?limit=1', null, auth());
  assert.match(list.json.orders[0].date, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z$/);
  assert.equal(typeof list.json.total, 'number');
});

test('compras concurrentes no sobrevenden el último ejemplar', { skip }, async () => {
  await api('PATCH', '/api/admin/variants/7', { stock: 1 }, auth());
  const results = await Promise.all(Array.from({ length: 5 }, () =>
    api('POST', '/api/orders', { items: [{ variantId: 7, quantity: 1 }], customer, shippingAddress })));
  assert.equal(results.filter(r => r.status === 201).length, 1);
  assert.equal(results.filter(r => r.status === 409).length, 4);
  assert.equal(await stockOf(7), 0);
});

test('cuentas: registro, inicio de sesión y sesión', { skip }, async () => {
  const body = { name: '  Ana   Pérez ', email: 'Cliente@Example.com', password: 'clave-de-cliente-1' };
  const reg = await api('POST', '/api/users/register', body);
  assert.equal(reg.status, 201);
  assert.deepEqual(reg.json.user, { id: reg.json.user.id, name: 'Ana Pérez', email: 'cliente@example.com' });
  assert.ok(reg.json.token && reg.json.expiresAt);
  assert.ok(!JSON.stringify(reg.json).includes('scrypt'), 'no debe filtrar el hash');
  assert.match((await q('SELECT contrasena_hash FROM Usuario'))[0].contrasena_hash, /^scrypt\$/);

  const dup = await api('POST', '/api/users/register', { ...body, email: 'CLIENTE@example.com' });
  assert.equal(dup.status, 409);
  assert.equal(dup.json.error.code, 'EMAIL_IN_USE');

  const bad = await api('POST', '/api/users/register', { name: '', email: 'no-es-correo', password: 'corta' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.json.error.details).sort(), ['email', 'name', 'password']);
  assert.equal((await api('POST', '/api/users/register', { name: 'x', email: 'a@b.cl' })).status, 400);

  const ok = await api('POST', '/api/users/login', { email: ' CLIENTE@example.com ', password: body.password });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.user.name, 'Ana Pérez');
  assert.equal((await api('POST', '/api/users/login', { email: 'cliente@example.com', password: 'otra-clave-distinta' })).status, 401);
  assert.equal((await api('POST', '/api/users/login', { email: 'nadie@example.com', password: body.password })).status, 401);
  assert.equal((await api('POST', '/api/users/login', { email: 1, password: 2 })).status, 400);

  const me = await api('GET', '/api/users/me', null, { Authorization: `Bearer ${ok.json.token}` });
  assert.equal(me.status, 200);
  assert.equal(me.json.user.email, 'cliente@example.com');
  assert.equal((await api('GET', '/api/users/me')).status, 401);
  assert.equal((await api('GET', '/api/users/me', null, { Authorization: 'Bearer basura' })).status, 401);
});

test('cuentas: un token de cliente no sirve como administrador, ni al revés', { skip }, async () => {
  const { signToken } = require('../lib/auth');
  const login = await api('POST', '/api/users/login', { email: 'cliente@example.com', password: 'clave-de-cliente-1' });
  const userAuth = { Authorization: `Bearer ${login.json.token}` };
  assert.equal((await api('GET', '/api/admin/orders', null, userAuth)).status, 401);
  assert.equal((await api('GET', '/api/admin/products', null, userAuth)).status, 401);
  assert.equal((await api('GET', '/api/users/me', null, auth())).status, 401); // token de administrador
  // Un token con rol "user" firmado con la clave de administración tampoco vale como sesión de cliente.
  const forged = signToken({ sub: login.json.user.id, role: 'user', exp: Date.now() + 60000 }, config.authSecret);
  assert.equal((await api('GET', '/api/users/me', null, { Authorization: `Bearer ${forged}` })).status, 401);
  const expired = signToken({ sub: login.json.user.id, role: 'user', exp: Date.now() - 1000 }, `${config.authSecret}:usuario`);
  assert.equal((await api('GET', '/api/users/me', null, { Authorization: `Bearer ${expired}` })).status, 401);
});

test('estáticos: sirve el frontend y bloquea rutas fuera de la lista', { skip }, async () => {
  const home = await fetch(base + '/');
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.equal((await fetch(base + '/js/app.js')).status, 200);
  assert.equal((await fetch(base + '/assets/aura.jpg')).headers.get('content-type'), 'image/jpeg');
  for (const p of ['/backend/schema.sql', '/backend/data/drusa.db', '/README.md', '/.gitignore', '/js/%2e%2e%2fbackend%2fserver.js', '/js/..%2f..%2f..%2fetc%2fpasswd', '/js/%00']) {
    const res = await fetch(base + p);
    assert.ok([400, 404].includes(res.status), `${p} → ${res.status}`);
  }
});

test('rutas desconocidas y métodos no permitidos', { skip }, async () => {
  assert.equal((await api('GET', '/api/nada')).status, 404);
  assert.equal((await api('DELETE', '/api/products')).status, 405);
  assert.equal((await api('GET', '/api/admin/orders/abc', null, auth())).status, 404);
  assert.equal((await api('GET', '/api/admin/orders/99999999999', null, auth())).status, 404);
});
