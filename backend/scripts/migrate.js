'use strict';
// Aplica backend/schema.sql a la base indicada en DATABASE_URL. Es idempotente: se puede repetir sin riesgo.
const { loadConfig } = require('../lib/config');
const { createPool, migrate } = require('../lib/db');

(async () => {
  const pool = createPool(loadConfig({ ...process.env, AUTH_SECRET: process.env.AUTH_SECRET || 'x'.repeat(32) }));
  try {
    await migrate(pool);
    console.log('Esquema aplicado correctamente.');
  } finally {
    await pool.end();
  }
})().catch(err => { console.error(`Error al migrar: ${err.message}`); process.exit(1); });
