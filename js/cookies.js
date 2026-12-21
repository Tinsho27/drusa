(() => {
 'use strict';
 const KEY = 'drusa-cookie-consent';
 const VERSION = '1';
 const MAX_AGE = 180 * 24 * 60 * 60 * 1000;

 const banner = document.createElement('section');
 banner.className = 'cookie-banner';
 banner.setAttribute('aria-labelledby', 'cookie-title');
 banner.hidden = true;
 banner.innerHTML = `
  <div class="cookie-heading">
   <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M27.5 15.2A12.1 12.1 0 1 1 16.8 4.5a5 5 0 0 0 5.7 5.7 5 5 0 0 0 5 5Z"/><circle cx="11" cy="12" r="1"/><circle cx="17" cy="19" r="1"/><circle cx="10" cy="21" r="1"/></svg>
   <h2 id="cookie-title">Tu privacidad nos importa</h2>
  </div>
  <p>En DRÛSA utilizamos cookies y tecnologías similares para mejorar tu experiencia de navegación. Puedes aceptar todas las opciones o personalizar tus preferencias.</p>
  <a class="cookie-privacy-link" href="politicas.html#privacidad">Política de privacidad</a>
  <div class="cookie-actions">
   <button class="cookie-button cookie-button-primary" type="button" data-cookie-choice="accepted">Aceptar todas</button>
   <button class="cookie-button cookie-button-secondary" type="button" data-cookie-choice="rejected">Rechazar opcionales</button>
   <button class="cookie-button cookie-button-tertiary" type="button" data-cookie-open>Configurar preferencias</button>
  </div>
  <p class="cookie-feedback" role="status" aria-live="polite"></p>`;

 const preferences = document.createElement('dialog');
 preferences.className = 'cookie-dialog';
 preferences.id = 'cookie-preferences';
 preferences.setAttribute('aria-labelledby', 'cookie-preferences-title');
 preferences.innerHTML = `
  <div class="cookie-dialog-heading">
   <div><p class="eyebrow">Privacidad</p><h2 id="cookie-preferences-title">Preferencias de cookies</h2></div>
   <button class="cookie-close" type="button" aria-label="Cerrar preferencias">×</button>
  </div>
  <div class="cookie-category">
   <div><h3>Cookies necesarias</h3><p>Permiten guardar tu consentimiento, mantener tu bolsa y sesión de cuenta, y registrar pedidos de demostración en este dispositivo.</p></div>
   <label class="cookie-switch"><input type="checkbox" checked disabled aria-label="Cookies necesarias, siempre activas"><span class="cookie-switch-track" aria-hidden="true"></span></label>
   <span class="cookie-always-on">Siempre activas</span>
  </div>
  <p class="cookie-no-optional">Por ahora no hay categorías opcionales habilitadas en el sitio.</p>
  <p class="cookie-feedback" role="status" aria-live="polite"></p>
  <button class="cookie-button cookie-button-primary cookie-save" type="button" data-cookie-save>Guardar preferencias</button>`;

 document.body.append(banner, preferences);

 function readConsent() {
  try {
   const raw = localStorage.getItem(KEY);
   if (!raw) return null;
   const value = JSON.parse(raw);
   const age = Date.now() - value.savedAt;
   if (value.version !== VERSION ||
       !Number.isFinite(value.savedAt) ||
       value.savedAt > Date.now() ||
       age >= MAX_AGE ||
       value.categories?.necessary !== true ||
       !['accepted', 'rejected', 'custom'].includes(value.choice)) return null;
   return value;
  } catch (error) {
   console.error('No se pudo leer el consentimiento de cookies.', error);
   return null;
  }
 }

 function saveConsent(choice, feedbackTarget) {
  const consent = {
   version: VERSION,
   savedAt: Date.now(),
   choice,
   categories: { necessary: true }
  };
  try {
   localStorage.setItem(KEY, JSON.stringify(consent));
   return true;
  } catch (error) {
   console.error('No se pudo guardar el consentimiento de cookies.', error);
   feedbackTarget.querySelector('.cookie-feedback').textContent = 'No pudimos guardar tu preferencia. Revisa la configuración de almacenamiento de tu navegador.';
   return false;
  }
 }

 function finish(choice) {
  if (!saveConsent(choice, preferences.open ? preferences : banner)) return;
  banner.hidden = true;
  if (preferences.open) preferences.close();
 }

 function openPreferences() {
  if (!preferences.open) preferences.showModal();
 }

 banner.querySelectorAll('[data-cookie-choice]').forEach(button => {
  button.addEventListener('click', () => finish(button.dataset.cookieChoice));
 });
 banner.querySelector('[data-cookie-open]').addEventListener('click', openPreferences);
 preferences.querySelector('.cookie-close').addEventListener('click', () => preferences.close());
 preferences.querySelector('[data-cookie-save]').addEventListener('click', () => finish('custom'));
 document.querySelectorAll('[data-cookie-settings]').forEach(link => {
  link.addEventListener('click', event => {
   event.preventDefault();
   openPreferences();
  });
 });

 if (!readConsent()) banner.hidden = false;
})();
