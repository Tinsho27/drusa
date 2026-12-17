'use strict';
const { HttpError } = require('./http');
const { tx } = require('./db');

const ORDER_STATUS = ['Recibido', 'Preparando', 'Despachado', 'Entregado', 'Cancelado'];
const PAYMENT_STATUS = ['Pendiente', 'Pagado', 'Fallido', 'Reembolsado'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INT_MAX = 2_147_483_647;
const clean = v => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim() : '');

function validateOrder(body) {
  const errors = {};
  const customer = body.customer || {};
  const ship = body.shippingAddress || {};
  const text = (obj, key, label, max) => {
    const v = clean(obj[key]);
    if (!v) errors[label] = 'Obligatorio.';
    else if (v.length > max) errors[label] = `Máximo ${max} caracteres.`;
    return v;
  };
  const name = text(customer, 'name', 'customer.name', 100);
  const email = text(customer, 'email', 'customer.email', 150).toLowerCase();
  if (email && !errors['customer.email'] && !EMAIL_RE.test(email)) errors['customer.email'] = 'Correo no válido.';
  const address = text(ship, 'address', 'shippingAddress.address', 300);
  const commune = text(ship, 'commune', 'shippingAddress.commune', 45);
  const region = text(ship, 'region', 'shippingAddress.region', 45);

  const merged = new Map();
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    errors.items = 'Debe incluir entre 1 y 30 productos.';
  } else {
    body.items.forEach((it, i) => {
      if (!it || !Number.isInteger(it.variantId) || it.variantId < 1 || it.variantId > INT_MAX) errors[`items[${i}].variantId`] = 'Identificador no válido.';
      else if (!Number.isInteger(it.quantity) || it.quantity < 1 || it.quantity > 99) errors[`items[${i}].quantity`] = 'Debe ser un entero entre 1 y 99.';
      else merged.set(it.variantId, (merged.get(it.variantId) || 0) + it.quantity);
    });
    for (const [id, qty] of merged) if (qty > 99) errors.items = `La cantidad total de la variante ${id} supera 99.`;
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'VALIDATION_ERROR', 'Hay datos inválidos en el pedido.', errors);
  // Orden ascendente por id: todas las compras bloquean filas en el mismo orden y no se producen interbloqueos.
  const items = [...merged].map(([variantId, quantity]) => ({ variantId, quantity })).sort((a, b) => a.variantId - b.variantId);
  return { items, name, email, address, communeRegion: `${commune}, ${region}` };
}

function shippingCost(subtotal, cfg) {
  return cfg.freeShippingOverCLP > 0 && subtotal >= cfg.freeShippingOverCLP ? 0 : cfg.shippingFlatCLP;
}

// Crea el pedido con precios del servidor y descuenta stock de forma atómica (una sola transacción).
async function createOrder(pool, body, cfg) {
  const input = validateOrder(body);
  return tx(pool, async c => {
    const lines = [];
    const problems = [];
    let subtotal = 0;
    for (const { variantId, quantity } of input.items) {
      // UPDATE condicional: bloquea la fila, descuenta solo si alcanza el stock y devuelve el precio vigente.
      const r = await c.query(
        `UPDATE Variante v SET stock_actual = v.stock_actual - $2
         FROM Producto p
         WHERE p.id_producto = v.id_producto AND v.id_variante = $1 AND v.activo AND p.activo AND v.stock_actual >= $2
         RETURNING v.id_variante, v.aroma, v.formato, v.precio, p.nombre`, [variantId, quantity]);
      if (r.rowCount) {
        const v = r.rows[0];
        subtotal += v.precio * quantity;
        lines.push({ v, quantity });
        continue;
      }
      const why = (await c.query(
        `SELECT v.stock_actual, v.aroma, v.formato, p.nombre FROM Variante v JOIN Producto p ON p.id_producto = v.id_producto
         WHERE v.id_variante = $1 AND v.activo AND p.activo`, [variantId])).rows[0];
      problems.push(why
        ? { variantId, code: 'OUT_OF_STOCK', message: `Stock insuficiente de ${why.nombre} (${why.aroma}, ${why.formato}).`, available: why.stock_actual }
        : { variantId, code: 'VARIANT_UNAVAILABLE', message: 'El producto ya no está disponible.' });
    }
    if (problems.length) throw new HttpError(409, 'STOCK_CONFLICT', 'Algunos productos no están disponibles en la cantidad pedida.', problems);
    const shipping = shippingCost(subtotal, cfg);
    const total = subtotal + shipping;
    const orderId = (await c.query(
      `INSERT INTO Pedido (nombre_cliente, email_cliente, direccion_despacho, comuna_region, monto_subtotal, costo_envio, monto_total)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_pedido`,
      [input.name, input.email, input.address, input.communeRegion, subtotal, shipping, total])).rows[0].id_pedido;
    for (const { v, quantity } of lines) {
      await c.query(
        `INSERT INTO Detalle_Pedido (id_pedido, id_variante, nombre_producto, aroma, formato, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`, [orderId, v.id_variante, v.nombre, v.aroma, v.formato, quantity, v.precio]);
    }
    return getOrder(c, orderId);
  });
}

function shape(row, items) {
  return {
    id: row.id_pedido, date: row.fecha,
    customer: { name: row.nombre_cliente, email: row.email_cliente },
    shippingAddress: { address: row.direccion_despacho, communeRegion: row.comuna_region },
    subtotalCLP: row.monto_subtotal, shippingCLP: row.costo_envio, totalCLP: row.monto_total,
    paymentStatus: row.estado_pago, status: row.estado_pedido,
    ...(items && { items: items.map(i => ({
      variantId: i.id_variante, product: i.nombre_producto, aroma: i.aroma, size: i.formato,
      quantity: i.cantidad, unitPriceCLP: i.precio_unitario,
    })) }),
  };
}

async function getOrder(db, id) {
  const row = (await db.query('SELECT * FROM Pedido WHERE id_pedido = $1', [id])).rows[0];
  if (!row) return null;
  const items = (await db.query('SELECT * FROM Detalle_Pedido WHERE id_pedido = $1 ORDER BY id_detalle', [id])).rows;
  return shape(row, items);
}

async function listOrders(db, { status, payment, limit, offset }) {
  const where = [];
  const params = [];
  if (status) { params.push(status); where.push(`estado_pedido = $${params.length}`); }
  if (payment) { params.push(payment); where.push(`estado_pago = $${params.length}`); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (await db.query(`SELECT COUNT(*)::int AS n FROM Pedido ${clause}`, params)).rows[0].n;
  const rows = (await db.query(
    `SELECT * FROM Pedido ${clause} ORDER BY id_pedido DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset])).rows;
  return { total, orders: rows.map(r => shape(r)) };
}

// Cambia estados. Cancelar devuelve el stock; un pedido cancelado ya no se puede modificar.
async function updateOrder(pool, id, body) {
  const errors = {};
  if (body.estadoPago !== undefined && !PAYMENT_STATUS.includes(body.estadoPago)) errors.estadoPago = `Valores: ${PAYMENT_STATUS.join(', ')}.`;
  if (body.estadoPedido !== undefined && !ORDER_STATUS.includes(body.estadoPedido)) errors.estadoPedido = `Valores: ${ORDER_STATUS.join(', ')}.`;
  if (Object.keys(errors).length || (body.estadoPago === undefined && body.estadoPedido === undefined)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Datos inválidos.', Object.keys(errors).length ? errors : { body: 'Indica estadoPago y/o estadoPedido.' });
  }
  return tx(pool, async c => {
    // FOR UPDATE: dos cancelaciones simultáneas no pueden devolver el stock dos veces.
    const row = (await c.query('SELECT * FROM Pedido WHERE id_pedido = $1 FOR UPDATE', [id])).rows[0];
    if (!row) throw new HttpError(404, 'NOT_FOUND', 'Pedido no encontrado.');
    if (row.estado_pedido === 'Cancelado') throw new HttpError(409, 'ORDER_CANCELLED', 'Un pedido cancelado no se puede modificar.');
    if (body.estadoPedido === 'Cancelado') {
      const detail = (await c.query('SELECT id_variante, cantidad FROM Detalle_Pedido WHERE id_pedido = $1 ORDER BY id_variante', [id])).rows;
      for (const d of detail) await c.query('UPDATE Variante SET stock_actual = stock_actual + $1 WHERE id_variante = $2', [d.cantidad, d.id_variante]);
    }
    await c.query('UPDATE Pedido SET estado_pago = $1, estado_pedido = $2 WHERE id_pedido = $3',
      [body.estadoPago ?? row.estado_pago, body.estadoPedido ?? row.estado_pedido, id]);
    return getOrder(c, id);
  });
}

module.exports = { createOrder, getOrder, listOrders, updateOrder, ORDER_STATUS, PAYMENT_STATUS };
