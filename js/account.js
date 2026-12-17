// Cuenta de cliente de cuenta.html: registro, inicio y cierre de sesión contra el servidor (API /api/users/*).
(() => {
 'use strict';
 const $ = s => document.querySelector(s);
 if (!$('#login-form')) return;

 const KEY = 'drusa-session-v1';
 // Vacío = mismo origen (en Vercel, /api/* se reenvía al backend desde vercel.json).
 const API = String(window.DRUSA_API_BASE || '').replace(/\/$/, '');
 const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
 const LABELS = { name: 'Nombre', email: 'Correo', password: 'Contraseña' };

 function readSession() {
  try {
   const s = JSON.parse(localStorage.getItem(KEY) || 'null');
   if (s && s.role === 'user' && typeof s.token === 'string' && Date.parse(s.expiresAt) > Date.now()) {
    return { role: 'user', token: s.token, name: String(s.name || ''), email: String(s.email || ''), expiresAt: s.expiresAt };
   }
  } catch { /* sin almacenamiento disponible */ }
  return null;
 }
 let session = readSession();
 function setSession(next) {
  session = next;
  try { next ? localStorage.setItem(KEY, JSON.stringify(next)) : localStorage.removeItem(KEY); } catch { /* la sesión dura mientras la página siga abierta */ }
  render();
 }

 function message(text, isError = true) {
  const box = $('#account-message');
  box.hidden = !text;
  box.textContent = text || '';
  box.dataset.error = String(isError);
 }

 function showView(view) {
  const login = view === 'login';
  $('#login-tab').setAttribute('aria-selected', String(login));
  $('#register-tab').setAttribute('aria-selected', String(!login));
  $('#login-panel').hidden = !login;
  $('#register-panel').hidden = login;
  message('');
 }

 function render() {
  $('#account-auth').hidden = Boolean(session);
  $('#account-profile').hidden = !session;
  if (session) {
   // textContent: los datos del servidor nunca se insertan como HTML.
   $('#profile-name').textContent = session.name.split(/\s+/)[0] || 'cliente';
   $('#profile-name-detail').textContent = session.name;
   $('#profile-email').textContent = session.email;
  }
 }

 async function request(path, { method = 'GET', body, token } = {}) {
  let response;
  try {
   response = await fetch(API + path, {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
   });
  } catch { return { status: 0, data: null }; }
  let data = null;
  try { data = await response.json(); } catch { /* respuesta sin JSON */ }
  return { status: response.status, data };
 }

 function errorText(result) {
  if (result.status === 0) return 'No pudimos conectar con el servidor. Intenta de nuevo en unos minutos.';
  const error = result.data && result.data.error;
  if (error && error.details && typeof error.details === 'object') {
   const parts = Object.entries(error.details).map(([key, text]) => `${LABELS[key] || key}: ${text}`);
   if (parts.length) return parts.join(' ');
  }
  if (error && error.message) return error.message;
  return result.status === 404 || result.status >= 500 ? 'El servicio de cuentas no está disponible por ahora.' : 'Ocurrió un error inesperado. Intenta de nuevo.';
 }

 // El botón queda deshabilitado mientras se espera la respuesta, para evitar envíos dobles.
 async function run(form, work) {
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  message('Un momento…', false);
  try { await work(); } finally { button.disabled = false; }
 }

 function start(form, data) {
  setSession({ role: 'user', token: data.token, name: data.user.name, email: data.user.email, expiresAt: data.expiresAt });
  form.reset();
  message('');
 }

 $('#login-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const email = $('#login-email').value.trim(), password = $('#login-password').value;
  if (!EMAIL_RE.test(email) || !password) return message('Ingresa tu correo y tu contraseña.');
  run(form, async () => {
   const result = await request('/api/users/login', { method: 'POST', body: { email, password } });
   if (result.status === 200) start(form, result.data); else message(errorText(result));
  });
 });

 $('#register-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = $('#register-name').value.trim(), email = $('#register-email').value.trim(), password = $('#register-password').value;
  if (!name) return message('Ingresa tu nombre.');
  if (!EMAIL_RE.test(email)) return message('Ingresa un correo válido.');
  if (password.length < 10) return message('La contraseña debe tener al menos 10 caracteres.');
  if (password !== $('#register-confirm').value) return message('Las contraseñas no coinciden.');
  run(form, async () => {
   const result = await request('/api/users/register', { method: 'POST', body: { name, email, password } });
   if (result.status === 201) start(form, result.data); else message(errorText(result));
  });
 });

 $('#logout').addEventListener('click', () => { setSession(null); showView('login'); });
 document.querySelectorAll('[data-account-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.accountView)));

 render();
 // Si la sesión guardada ya no vale en el servidor se descarta (sin conexión, se conserva).
 if (session) request('/api/users/me', { token: session.token }).then(result => { if (result.status === 401) setSession(null); });
})();
