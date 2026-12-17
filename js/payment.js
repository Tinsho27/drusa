// Paso "Pagar" de la bolsa: por ahora solo muestra que la integración con Webpay está pendiente.
// No envía datos, no crea pedidos y no descuenta stock. Archivo independiente: no modifica app.js.
(() => {
 'use strict';
 const $ = selector => document.querySelector(selector);
 const cart = $('#cart'), pending = $('#payment-pending'), pay = $('#pay'), back = $('#back-to-cart');
 if (!cart || !pending || !pay || !back) return;

 const normal = [$('#cart-items'), cart.querySelector('.cart-bottom')];
 const title = $('#cart-title');

 function show(waiting) {
  normal.forEach(section => { section.hidden = waiting; });
  pending.hidden = !waiting;
  title.textContent = waiting ? 'Pago' : 'Tu bolsa';
  if (waiting) $('#pending-subtotal').textContent = $('#subtotal').textContent;
 }

 pay.addEventListener('click', () => show(true));
 back.addEventListener('click', () => show(false));
 // Al cerrar la bolsa siempre se vuelve a la vista normal.
 cart.addEventListener('close', () => show(false));
})();
