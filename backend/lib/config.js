'use strict';
const path = require('node:path');
const crypto = require('node:crypto');

const int = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

// SSL activado salvo para bases locales o si DATABASE_SSL=disable.
function databaseSsl(env) {
  if ((env.DATABASE_SSL || '').toLowerCase() === 'disable') return false;
  try {
    const host = new URL(env.DATABASE_URL).hostname;
    return !['localhost', '127.0.0.1', '::1', '[::1]'].includes(host);
  } catch { return true; }
}

function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  let authSecret = env.AUTH_SECRET || '';
  if (production && authSecret.length < 32) {
    throw new Error('AUTH_SECRET es obligatorio en producción (mínimo 32 caracteres).');
  }
  if (!authSecret) {
    authSecret = crypto.randomBytes(32).toString('base64url');
    console.warn('[aviso] AUTH_SECRET no definido: se usa uno temporal; las sesiones de administrador se cierran al reiniciar.');
  }
  return {
    port: int(env.PORT, 3000),
    production,
    databaseUrl: env.DATABASE_URL || '',
    databaseSsl: databaseSsl(env),
    poolMax: Math.max(1, int(env.DATABASE_POOL_MAX, 5)),
    pgOptions: undefined,
    authSecret,
    corsOrigins: (env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean),
    shippingFlatCLP: int(env.SHIPPING_FLAT_CLP, 3990),
    freeShippingOverCLP: int(env.FREE_SHIPPING_OVER_CLP, 0),
    seedStock: int(env.SEED_STOCK, 10),
    trustProxy: env.TRUST_PROXY === '1',
    staticRoot: path.resolve(__dirname, '..', '..'),
    productsFile: path.resolve(__dirname, '..', '..', 'js', 'products.js'),
    loginLimit: { windowMs: 15 * 60 * 1000, max: 10 },
    orderLimit: { windowMs: 10 * 60 * 1000, max: 20 },
  };
}

module.exports = { loadConfig };
