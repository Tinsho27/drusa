'use strict';
// Cuentas de clientes: registro e inicio de sesión. Las contraseñas se guardan solo como hash scrypt.
const { HttpError } = require('./http');
const { hashPassword, verifyPassword, DUMMY_HASH } = require('./auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 200;
const clean = v => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim() : '');

const publicUser = row => ({ id: row.id_usuario, name: row.nombre, email: row.correo });

function validateRegistration(body) {
  const errors = {};
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!name) errors.name = 'Obligatorio.';
  else if (name.length > 100) errors.name = 'Máximo 100 caracteres.';
  if (!email) errors.email = 'Obligatorio.';
  else if (email.length > 150) errors.email = 'Máximo 150 caracteres.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Correo no válido.';
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    errors.password = `Debe tener entre ${PASSWORD_MIN} y ${PASSWORD_MAX} caracteres.`;
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'VALIDATION_ERROR', 'Revisa los datos ingresados.', errors);
  return { name, email, password };
}

async function registerUser(db, body) {
  const { name, email, password } = validateRegistration(body);
  try {
    const row = (await db.query(
      'INSERT INTO Usuario (nombre, correo, contrasena_hash) VALUES ($1, $2, $3) RETURNING id_usuario, nombre, correo',
      [name, email, hashPassword(password)])).rows[0];
    return publicUser(row);
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'EMAIL_IN_USE', 'Ya existe una cuenta con ese correo.');
    throw err;
  }
}

async function authenticateUser(db, body) {
  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string' || email.length > 150 || password.length > PASSWORD_MAX) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Correo y contraseña son obligatorios.');
  }
  const row = (await db.query(
    'SELECT id_usuario, nombre, correo, contrasena_hash FROM Usuario WHERE correo = $1', [email.trim().toLowerCase()])).rows[0];
  // Se verifica siempre (con un hash de relleno si el correo no existe) para no revelar correos por tiempo de respuesta.
  const ok = verifyPassword(password, row ? row.contrasena_hash : DUMMY_HASH);
  if (!row || !ok) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.');
  return publicUser(row);
}

async function getUser(db, id) {
  const row = (await db.query('SELECT id_usuario, nombre, correo FROM Usuario WHERE id_usuario = $1', [id])).rows[0];
  return row ? publicUser(row) : null;
}

module.exports = { registerUser, authenticateUser, getUser };
