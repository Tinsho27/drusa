// Solo demostración local. Este perfil no autoriza operaciones del servidor.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const tabs = [...document.querySelectorAll('[data-account-view]')];
  const sessionKey = 'drusa.demo.session.v1';
  const userKey = email => 'drusa.demo.user.v1:' + email;
  const message = byId('account-message');
  let busy = false;

  function notify(text = '', error = false) {
    message.textContent = text;
    message.dataset.error = String(error);
    message.hidden = !text;
  }

  function select(view) {
    if (busy) return;
    notify();
    for (const tab of tabs) {
      const active = tab.dataset.accountView === view;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      byId(tab.getAttribute('aria-controls')).hidden = !active;
      if (!active) byId(tab.dataset.accountView + '-form').reset();
    }
  }

  for (const tab of tabs) {
    tab.onclick = () => select(tab.dataset.accountView);
    tab.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End'
        ? tabs[1] : tabs.find(item => item !== tab);
      next.click();
      next.focus();
    };
  }

  function render(user) {
    byId('account-auth').hidden = !!user;
    byId('account-profile').hidden = !user;
    byId('profile-name').textContent = user?.name || '';
    byId('profile-name-detail').textContent = user?.name || '';
    byId('profile-email').textContent = user?.email || '';
    byId('login-form').reset();
    byId('register-form').reset();
    notify();
  }

  // PBKDF2 con sal aleatoria independiente para cada registro.
  async function derive(password, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
      'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({
      name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: new Uint8Array(salt)
    }, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
  }

  const read = email => JSON.parse(localStorage.getItem(userKey(email)));
  const storageError = () => notify('No pudimos acceder a los datos de prueba. Revisa el almacenamiento del navegador.', true);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const register = form.id === 'register-form';
    const prefix = register ? 'register-' : 'login-';
    const email = byId(prefix + 'email').value.trim().toLowerCase();
    const password = byId(prefix + 'password').value;
    const name = byId('register-name').value.trim();
    if (!window.crypto?.subtle) return notify('Abre la página con HTTPS o en localhost para usar las cuentas de prueba.', true);
    if (register && name.length < 2) return notify('Escribe un nombre de al menos dos caracteres.', true);
    if (register && password !== byId('register-confirm').value) return notify('Las contraseñas no coinciden.', true);

    busy = true;
    const controls = [...tabs, ...form.elements];
    controls.forEach(control => control.disabled = true);
    notify('Un momento…');
    try {
      let user = read(email);
      if (register) {
        const duplicate = () => notify('Este correo ya está registrado en este navegador. Inicia sesión.', true);
        if (user) return duplicate();
        const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
        user = { name, email, salt, hash: await derive(password, salt) };
        if (read(email)) return duplicate();
        localStorage.setItem(userKey(email), JSON.stringify(user));
      } else if (!user || user.email !== email || await derive(password, user.salt) !== user.hash) {
        return notify('Correo o contraseña incorrectos.', true);
      }
      sessionStorage.setItem(sessionKey, email);
      render(user);
      byId('logout').focus();
    } catch {
      storageError();
    } finally {
      busy = false;
      controls.forEach(control => control.disabled = false);
    }
  }

  byId('login-form').onsubmit = submit;
  byId('register-form').onsubmit = submit;
  byId('logout').onclick = () => {
    render(null);
    select('login');
    byId('login-email').focus();
    try {
      sessionStorage.removeItem(sessionKey);
      notify('Sesión cerrada.');
    } catch {
      storageError();
    }
  };

  select('login');
  function restore() {
    try {
      const email = sessionStorage.getItem(sessionKey);
      render(email ? read(email) : null);
    } catch {
      render(null);
      storageError();
    }
  }
  restore();
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
})();
