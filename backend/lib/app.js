'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createPool } = require('./db');
const { HttpError, sendJson, readJson, rateLimiter } = require('./http');
const { hashPassword, verifyPassword, DUMMY_HASH, signToken, verifyToken } = require('./auth');
const catalog = require('./catalog');
const orders = require('./orders');
const users = require('./users');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon',
};
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const USER_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function createApp(config, existingPool) {
  const db = existingPool || createPool(config);
  const allowLogin = rateLimiter(config.loginLimit);
  const allowOrder = rateLimiter(config.orderLimit);
  const routes = [];
  const route = (method, pattern, handler) =>
    routes.push({ method, handler, re: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`) });

  const clientIp = req =>
    (config.trustProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || 'unknown';
  const idParam = value => {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 2_147_483_647) throw new HttpError(404, 'NOT_FOUND', 'Recurso no encontrado.');
    return n;
  };
  const requireAdmin = req => {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    const payload = m && verifyToken(m[1], config.authSecret);
    if (!payload) throw new HttpError(401, 'UNAUTHORIZED', 'Sesión no válida o expirada.');
    return payload;
  };
  // Los tokens de clientes se firman con una clave derivada distinta a la de administración: un token de cliente
  // nunca valida como administrador (ni al revés), aunque lleve el mismo número de id.
  const userSecret = `${config.authSecret}:usuario`;
  const requireUser = req => {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    const payload = m && verifyToken(m[1], userSecret);
    if (!payload || payload.role !== 'user') throw new HttpError(401, 'UNAUTHORIZED', 'Sesión no válida o expirada.');
    return payload;
  };
  const userSession = user => {
    const exp = Date.now() + USER_TOKEN_TTL_MS;
    return { token: signToken({ sub: user.id, role: 'user', exp }, userSecret), expiresAt: new Date(exp).toISOString(), user };
  };
  const page = query => ({
    limit: Math.min(200, Math.max(1, Number.parseInt(query.get('limit'), 10) || 50)),
    offset: Math.max(0, Number.parseInt(query.get('offset'), 10) || 0),
  });

  // ---- Rutas públicas ----
  route('GET', '/api/health', ({ res }) => sendJson(res, 200, { status: 'ok' }));

  route('GET', '/api/products', async ({ res, query }) =>
    sendJson(res, 200, { products: await catalog.listProducts(db, { category: query.get('category') || undefined }) }));

  route('GET', '/api/shipping-rules', ({ res }) =>
    sendJson(res, 200, { flatCLP: config.shippingFlatCLP, freeOverCLP: config.freeShippingOverCLP || null }));

  route('POST', '/api/orders', async ({ req, res }) => {
    if (!allowOrder(clientIp(req))) throw new HttpError(429, 'RATE_LIMITED', 'Demasiadas solicitudes. Intenta más tarde.');
    const order = await orders.createOrder(db, await readJson(req), config);
    // El pago se confirma por separado (Webpay aún no integrado): el pedido nace con pago "Pendiente".
    sendJson(res, 201, {
      orderId: order.id, subtotalCLP: order.subtotalCLP, shippingCLP: order.shippingCLP, totalCLP: order.totalCLP,
      paymentStatus: order.paymentStatus, status: order.status, items: order.items,
    });
  });

  // ---- Cuentas de clientes ----
  route('POST', '/api/users/register', async ({ req, res }) => {
    if (!allowLogin(clientIp(req))) throw new HttpError(429, 'RATE_LIMITED', 'Demasiados intentos. Intenta más tarde.');
    sendJson(res, 201, userSession(await users.registerUser(db, await readJson(req))));
  });
  route('POST', '/api/users/login', async ({ req, res }) => {
    if (!allowLogin(clientIp(req))) throw new HttpError(429, 'RATE_LIMITED', 'Demasiados intentos. Intenta más tarde.');
    sendJson(res, 200, userSession(await users.authenticateUser(db, await readJson(req))));
  });
  route('GET', '/api/users/me', async ({ req, res }) => {
    const user = await users.getUser(db, requireUser(req).sub);
    if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Sesión no válida o expirada.');
    sendJson(res, 200, { user });
  });

  // ---- Administración ----
  route('POST', '/api/admin/login', async ({ req, res }) => {
    if (!allowLogin(clientIp(req))) throw new HttpError(429, 'RATE_LIMITED', 'Demasiados intentos. Intenta más tarde.');
    const { email, password } = await readJson(req);
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 150 || password.length > 200) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Correo y contraseña son obligatorios.');
    }
    const admin = (await db.query('SELECT id_admin, contrasena_hash FROM Administrador WHERE correo = $1', [email.trim().toLowerCase()])).rows[0];
    const ok = verifyPassword(password, admin ? admin.contrasena_hash : DUMMY_HASH);
    if (!admin || !ok) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.');
    const exp = Date.now() + TOKEN_TTL_MS;
    sendJson(res, 200, { token: signToken({ sub: admin.id_admin, exp }, config.authSecret), expiresAt: new Date(exp).toISOString() });
  });

  route('GET', '/api/admin/orders', async ({ req, res, query }) => {
    requireAdmin(req);
    sendJson(res, 200, await orders.listOrders(db, {
      status: query.get('status') || undefined, payment: query.get('payment') || undefined, ...page(query),
    }));
  });
  route('GET', '/api/admin/orders/:id', async ({ req, res, params }) => {
    requireAdmin(req);
    const order = await orders.getOrder(db, idParam(params.id));
    if (!order) throw new HttpError(404, 'NOT_FOUND', 'Pedido no encontrado.');
    sendJson(res, 200, order);
  });
  route('PATCH', '/api/admin/orders/:id', async ({ req, res, params }) => {
    requireAdmin(req);
    sendJson(res, 200, await orders.updateOrder(db, idParam(params.id), await readJson(req)));
  });
  route('GET', '/api/admin/products', async ({ req, res }) => {
    requireAdmin(req);
    sendJson(res, 200, { products: await catalog.adminListProducts(db) });
  });
  route('GET', '/api/admin/low-stock', async ({ req, res }) => {
    requireAdmin(req);
    sendJson(res, 200, { variants: await catalog.lowStock(db) });
  });
  route('PATCH', '/api/admin/variants/:id', async ({ req, res, params }) => {
    requireAdmin(req);
    sendJson(res, 200, await catalog.updateVariant(db, idParam(params.id), await readJson(req)));
  });

  const PAGES = ['index.html', 'tienda.html', 'cuenta.html', 'admin.html', 'politicas.html', 'styles.css'];
  // ---- Frontend estático (solo las páginas HTML, styles.css, js/ y assets/) ----
  function serveStatic(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Método no permitido.');
    let rel;
    try { rel = decodeURIComponent(pathname); } catch { throw new HttpError(400, 'BAD_REQUEST', 'Ruta no válida.'); }
    if (rel === '/') rel = '/index.html';
    const file = path.resolve(config.staticRoot, `.${rel}`);
    // Se valida la ruta ya resuelta (no el texto de la URL), así '..' no puede escapar de las carpetas públicas.
    const within = dir => file.startsWith(path.join(config.staticRoot, dir) + path.sep);
    const allowed = PAGES.some(name => file === path.join(config.staticRoot, name)) || within('js') || within('assets');
    if (!allowed || rel.includes('\0')) throw new HttpError(404, 'NOT_FOUND', 'No encontrado.');
    let stat;
    try { stat = fs.statSync(file); } catch { throw new HttpError(404, 'NOT_FOUND', 'No encontrado.'); }
    if (!stat.isFile()) throw new HttpError(404, 'NOT_FOUND', 'No encontrado.');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    try {
      const url = new URL(req.url, 'http://localhost');
      if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname);

      res.setHeader('Cache-Control', 'no-store');
      const origin = req.headers.origin;
      if (origin && config.corsOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      }
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

      let pathMatched = false;
      for (const r of routes) {
        const m = r.re.exec(url.pathname);
        if (!m) continue;
        pathMatched = true;
        if (r.method !== req.method) continue;
        return await r.handler({ req, res, params: m.groups || {}, query: url.searchParams });
      }
      throw pathMatched
        ? new HttpError(405, 'METHOD_NOT_ALLOWED', 'Método no permitido.')
        : new HttpError(404, 'NOT_FOUND', 'Ruta no encontrada.');
    } catch (err) {
      if (res.headersSent) return res.end();
      if (err instanceof HttpError) {
        return sendJson(res, err.status, { error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) } });
      }
      console.error(err);
      sendJson(res, 500, { error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor.' } });
    }
  });
  // Si el pool lo creó la app, se cierra con el servidor; si lo pasaron desde fuera, lo cierra quien lo creó.
  if (!existingPool) server.on('close', () => { db.end().catch(() => {}); });
  return { server, db };
}

module.exports = { createApp, hashPassword };
