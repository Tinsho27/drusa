'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

// Quita sslmode de la URL: las versiones nuevas de pg lo interpretan como "verificar certificado" y
// fallan con el certificado de Supabase. El SSL se controla con config.databaseSsl.
function cleanUrl(url) {
  const u = new URL(url);
  u.searchParams.delete('sslmode');
  u.searchParams.delete('uselibpqcompat');
  return u.toString();
}

function createPool(config) {
  if (!config.databaseUrl) throw new Error('Falta DATABASE_URL (cadena de conexión de Supabase). Revisa backend/.env.example.');
  const pool = new Pool({
    connectionString: cleanUrl(config.databaseUrl),
    max: config.poolMax,
    ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
    options: config.pgOptions,
  });
  pool.on('error', err => console.error('[db] error en una conexión inactiva:', err.message));
  return pool;
}

// Ejecuta fn(client) dentro de una transacción; si lanza, revierte todo.
async function tx(pool, fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch { /* la conexión ya se perdió */ }
    throw err;
  } finally {
    client.release();
  }
}

// Aplica schema.sql (idempotente).
async function migrate(pool) {
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
}

module.exports = { createPool, tx, migrate };
