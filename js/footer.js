(() => {
 'use strict';
 const year = document.querySelector('#footer-year');
 if (year) year.textContent = String(new Date().getFullYear());

 const site = SITE;
 const whatsapp = String(site.whatsapp || '').replace(/\D/g, '');
 const socialUrls = {
  instagram: site.instagram,
  facebook: site.facebook,
  tiktok: site.tiktok,
  whatsapp: whatsapp ? `https://wa.me/${whatsapp}` : ''
 };
 Object.entries(socialUrls).forEach(([name, value]) => {
  const link = document.querySelector(`[data-social="${name}"]`);
  if (!link) return;
  link.hidden = false;
  if (!value) {
   link.setAttribute('aria-disabled', 'true');
   link.tabIndex = -1;
   return;
  }
  const url = new URL(value, location.href);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
   link.setAttribute('aria-disabled', 'true');
   link.tabIndex = -1;
   return;
  }
  link.href = url.href;
  link.removeAttribute('aria-disabled');
  link.removeAttribute('tabindex');
 });

 const contact = document.querySelector('#footer-contact-info');
 if (contact) {
  const links = [];
  if (site.email) links.push(`<a href="mailto:${encodeURIComponent(site.email.trim())}">${site.email.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</a>`);
  if (whatsapp) links.push(`<a href="https://wa.me/${whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`);
  contact.innerHTML = links.length ? links.join('') : '<span>Datos de contacto por definir.</span>';
 }

 const paymentMarks = {
  webpay: '<svg viewBox="0 0 110 32" role="img" aria-label="Webpay"><text x="4" y="23">Webpay</text></svg>',
  visa: '<svg viewBox="0 0 76 32" role="img" aria-label="Visa"><text x="4" y="23">VISA</text></svg>',
  mastercard: '<svg viewBox="0 0 86 32" role="img" aria-label="Mastercard"><circle cx="27" cy="16" r="11"/><circle cx="42" cy="16" r="11"/><text x="54" y="20">MC</text></svg>',
  mercadopago: '<svg viewBox="0 0 140 32" role="img" aria-label="Mercado Pago"><text x="4" y="21">mercado pago</text></svg>'
 };
 const payments = document.querySelector('#footer-payments');
 if (payments) {
  const enabled = [...new Set(site.paymentMethods || [])].filter(method => Object.prototype.hasOwnProperty.call(paymentMarks, method));
  if (enabled.length) {
   payments.innerHTML = enabled.map(method => `<span class="payment-mark payment-${method}">${paymentMarks[method]}</span>`).join('');
   payments.hidden = false;
  }
 }
})();
