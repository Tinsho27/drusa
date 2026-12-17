'use strict';
// Crea o actualiza un administrador. Pregunta el correo y la clave por consola
// (también acepta las variables ADMIN_EMAIL y ADMIN_PASSWORD, útil para automatizar).
const readline = require('node:readline');
const { loadConfig } = require('../lib/config');
const { createPool } = require('../lib/db');
const { hashPassword } = require('../lib/auth');

function ask(question, { hidden = false } = {}) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = s => { if (s.includes(question)) process.stdout.write(s); };
    rl.question(question, answer => { rl.close(); if (hidden) process.stdout.write('\n'); resolve(answer); });
  });
}

(async () => {
  const email = (process.env.ADMIN_EMAIL || await ask('Correo del administrador: ')).trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || await ask('Contraseña (mínimo 10 caracteres): ', { hidden: true });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 150 || password.length < 10 || password.length > 200) {
    console.error('Correo no válido o contraseña fuera de rango (10 a 200 caracteres).');
    process.exit(1);
  }
  const pool = createPool(loadConfig({ ...process.env, AUTH_SECRET: process.env.AUTH_SECRET || 'x'.repeat(32) }));
  try {
    // Sin depender de un índice único preexistente: actualiza si existe, inserta si no.
    const hash = hashPassword(password);
    const up = await pool.query('UPDATE Administrador SET contrasena_hash = $2 WHERE correo = $1', [email, hash]);
    if (!up.rowCount) await pool.query('INSERT INTO Administrador (correo, contrasena_hash) VALUES ($1, $2)', [email, hash]);
    console.log(`Administrador listo: ${email}`);
  } finally {
    await pool.end();
  }
})().catch(err => { console.error(`Error: ${err.message}`); process.exit(1); });
