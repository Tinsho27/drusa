const $ = s => document.querySelector(s);
const money = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const normalize = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const find = id => PRODUCTS.find(p => p.id === id);
const shown = () => PRODUCTS.filter(p => p.visible !== false);
const line = i => find(i.id).sizes[i.size].price * i.qty;
let category = 'Todos', cart = [], toastTimer;
const sel = Object.fromEntries(PRODUCTS.map(p => [p.id, {aroma:Math.max(0, p.aromas.findIndex(a => a.available !== false)), size:0}]));
const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2500); };

try {
 const saved = JSON.parse(localStorage.getItem('drusa-cart-v2') || '[]');
 if (Array.isArray(saved)) cart = saved.filter(i => { const p = find(i.id); return p && p.aromas.some(a => a.name === i.aroma && a.available!==false) && Number.isInteger(i.size) && p.sizes[i.size] && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 99; }).map(({id,aroma,size,qty}) => ({id,aroma,size,qty}));
} catch { /* el catálogo funciona sin almacenamiento */ }

if ($('#hero-pill')) $('#hero-pill').textContent = `${new Set(shown().map(p => p.category)).size} categorías · ${shown().length} productos`;
const categories = ['Todos', ...new Set(shown().map(p => p.category))];
if ($('.filters')) $('.filters').innerHTML = categories.map((c,i) => `<button class="filter ${i===0?'active':''}" aria-pressed="${i===0}" data-category="${esc(c)}">${esc(c)}</button>`).join('');
function setCategory(c) {
 category = c;
 document.querySelectorAll('.filter').forEach(x => { const on = x.dataset.category === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on); });
 renderProducts();
}
$('.filters')?.addEventListener('click', e => { const b = e.target.closest('[data-category]'); if (b) setCategory(b.dataset.category); });
$('#cat-grid').innerHTML = categories.slice(1).map(c => { const p = shown().find(x => x.category === c); return `<button class="cat" data-cat="${esc(c)}"><img src="${p.image}" alt=""><b>${esc(c)}</b><span>Ver categoría</span></button>`; }).join('');
$('#cat-grid').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; if (!$('#tienda')) {
 location.href = 'tienda.html?categoria=' + encodeURIComponent(b.dataset.cat) + '#tienda';
 return;
}
setCategory(b.dataset.cat); $('#tienda').scrollIntoView({behavior:'smooth'}); });

function photo(p, aroma, size) {
 return p.sizes.length > 1 ? p.sizes[size].image || p.image : aroma?.image || p.image;
}
function renderProducts() {
 const q = normalize($('#search').value.trim());
 const list = shown().filter(p => (category === 'Todos' || p.category === category) && normalize([p.name, p.category, p.tagline, p.description, ...p.sizes.map(x => x.label), ...p.aromas.flatMap(a => [a.name, a.desc])].join(' ')).includes(q));
 $('#result-count').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
 $('#empty').hidden = list.length > 0;
 $('#products').innerHTML = list.map(p => {
  const s = sel[p.id], off = p.aromas[s.aroma].available === false;
  const chips = (kind, items) => items.map((t,i) => `<label class="chip"><input type="radio" name="${kind}-${p.id}" value="${i}" ${i===s[kind]?'checked':''} ${t.off?'disabled':''}><span>${esc(t.label)}${t.off?' · agotado':''}</span></label>`).join('');
  return `<article class="product">
   <div class="product-media"><img loading="lazy" id="photo-${p.id}" src="${photo(p,p.aromas[s.aroma],s.size)}" alt="${esc(p.alt)}"></div>
   <div class="product-body">
    <p class="product-cat">${esc(p.category)}</p><h3>${esc(p.name)}</h3>
    <p class="tagline">${esc(p.tagline)}</p><p class="desc">${esc(p.description)}</p>
    <fieldset ${p.aromas.length===1 && !p.aromas[0].desc?"hidden":""}><legend>${esc(p.kind || "Aroma")}</legend><div class="chips">${chips('aroma', p.aromas.map(a => ({label:a.name, off:a.available === false})))}</div><p class="aroma-desc" id="ad-${p.id}">${esc(p.aromas[s.aroma].desc)}</p></fieldset>
    <fieldset ${p.sizes.length===1 && p.sizes[0].label==="Unidad"?"hidden":""}><legend>Formato</legend><div class="chips">${chips('size', p.sizes.map(z => ({label:z.label})))}</div></fieldset>
    <div class="buy"><strong id="price-${p.id}">${money(p.sizes[s.size].price)}</strong><button class="add-button" data-add="${p.id}" ${off?'disabled':''}>${off?'Agotado':'Agregar a la bolsa +'}</button></div>
    <details ${p.usage.length?"":"hidden"}><summary>Cómo usarlo</summary><ul>${p.usage.map(u => `<li>${esc(u)}</li>`).join('')}</ul></details>
   </div></article>`;
 }).join('');
}
$('#search')?.addEventListener('input', renderProducts);

$('#products')?.addEventListener('change', e => {
 const m = /^(aroma|size)-(.+)$/.exec(e.target.name || ''); if (!m) return;
 const [, kind, id] = m, p = find(id);
 sel[id][kind] = Number(e.target.value);
 $('#photo-' + id).src = photo(p,p.aromas[sel[id].aroma],sel[id].size);
 if (kind === 'aroma') $('#ad-' + id).textContent = p.aromas[sel[id].aroma].desc;
 else $('#price-' + id).textContent = money(p.sizes[sel[id].size].price);
});
$('#products')?.addEventListener('click', e => {
 const b = e.target.closest('[data-add]'); if (!b) return;
 const id = b.dataset.add, p = find(id), aroma = p.aromas[sel[id].aroma].name, size = sel[id].size;
 const ex = cart.find(i => i.id === id && i.aroma === aroma && i.size === size);
 if (ex) ex.qty = Math.min(99, ex.qty + 1); else cart.push({id, aroma, size, qty:1});
 save(); toast(`${p.name}${p.aromas.length>1?" · "+aroma:""} agregado a tu bolsa`);
});

function save() { try { localStorage.setItem('drusa-cart-v2', JSON.stringify(cart)); } catch {} renderCart(); $('#order-summary').hidden = true; }
function variantLabel(p,i) {
 return [p.aromas.length>1 ? i.aroma : '',p.sizes[i.size].label].filter(Boolean).join(' · ');
}
function renderCart() {
 const count = cart.reduce((n,i) => n + i.qty, 0);
 $('#cart-count').textContent = count; $('#cart-count').hidden = count === 0;
 $('#checkout').disabled = cart.length === 0;
 $('#cart-items').innerHTML = cart.length ? cart.map((i,n) => { const p = find(i.id); return `<article class="cart-item"><img src="${photo(p,p.aromas.find(a=>a.name===i.aroma),i.size)}" alt=""><div><h3>${esc(p.name)}</h3><p>${esc(variantLabel(p,i))}</p><strong>${money(line(i))}</strong><div class="quantity"><button data-index="${n}" data-action="minus" aria-label="Disminuir cantidad de ${esc(p.name)}, ${esc(i.aroma)}">−</button><span>${i.qty}</span><button data-index="${n}" data-action="plus" aria-label="Aumentar cantidad de ${esc(p.name)}, ${esc(i.aroma)}">+</button><button data-index="${n}" data-action="remove">Quitar</button></div></div></article>`; }).join('')
  : '<p class="empty-cart">Tu bolsa está vacía. Encuentra tu próximo aroma en la colección.</p>';
 $('#subtotal').textContent = money(cart.reduce((s,i) => s + line(i), 0));
}
$('#cart-items').addEventListener('click', e => {
 const b = e.target.closest('[data-action]'); if (!b) return;
 const n = Number(b.dataset.index), a = b.dataset.action;
 if (a === 'remove') cart.splice(n,1);
 else { cart[n].qty = Math.min(99, cart[n].qty + (a === 'plus' ? 1 : -1)); if (cart[n].qty <= 0) cart.splice(n,1); }
 save(); $('#order-done').hidden = true;
});
$('#open-cart').addEventListener('click', () => $('#cart').showModal());
$('#close-cart').addEventListener('click', () => $('#cart').close());
$('#checkout').addEventListener('click', () => {
 if (!cart.length) return;
 $('#order-done').hidden = true; $('#order-summary').hidden = false;
 $('#order-text').textContent = cart.map(i => { const p = find(i.id); return `${i.qty} × ${p.name}\n${variantLabel(p,i)}\n${money(line(i))}`; }).join('\n\n') + '\n\nSubtotal: ' + money(cart.reduce((s,i) => s + line(i), 0)) + '\nNo incluye despacho.';
});
$('#send-order').addEventListener('click', () => {
 const name = $('#cust-name').value.trim(), contact = $('#cust-contact').value.trim();
 if (!name || !contact) { toast('Completa tu nombre y un contacto'); return; }
 const id = 'D-' + Date.now().toString(36).toUpperCase();
 const order = {id, date:new Date().toISOString(), name, contact, status:'Pendiente', total:cart.reduce((s,i) => s + line(i), 0),
  items:cart.map(i => { const p = find(i.id); return {name:p.name, aroma:i.aroma, size:p.sizes[i.size].label, qty:i.qty, unit:p.sizes[i.size].price}; })};
 try { const all = JSON.parse(localStorage.getItem('drusa-orders-v1') || '[]'); all.unshift(order); localStorage.setItem('drusa-orders-v1', JSON.stringify(all)); }
 catch { toast('No pudimos guardar el pedido en este navegador'); return; }
 cart = []; save();
 $('#order-done').textContent = `Pedido ${id} registrado. Te contactaremos para confirmar disponibilidad y despacho.`; $('#order-done').hidden = false;
});

const header = $('header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive:true}); onScroll();
document.addEventListener('click', e => {
 const b = e.target.closest('.button, .add-button'); if (!b || b.disabled) return;
 const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
 const x = e.detail === 0 ? r.width / 2 : e.clientX - r.left, y = e.detail === 0 ? r.height / 2 : e.clientY - r.top;
 const d = document.createElement('span');
 d.className = 'ripple'; d.style.cssText = `width:${size}px;height:${size}px;left:${x - size/2}px;top:${y - size/2}px`;
 b.appendChild(d); setTimeout(() => d.remove(), 700);
});

// Contacto y envío (se configuran en SITE, dentro de products.js)
const wa = String(SITE.whatsapp || '').replace(/\D/g, '');
if (wa) { const w = $('#wa'); w.href = `https://wa.me/${wa}?text=${encodeURIComponent('Hola, vengo desde la página web de Drusa y quiero consultar por productos')}`; w.hidden = false; }
if (SITE.shipping) { $('#envio p').textContent = SITE.shipping; $('#envio').hidden = false; }
const contact = [SITE.email && `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>`, wa && `<a href="https://wa.me/${wa}" rel="noopener">WhatsApp +${wa}</a>`, SITE.instagram && `<a href="${esc(SITE.instagram)}" rel="noopener">Instagram</a>`, SITE.facebook && `<a href="${esc(SITE.facebook)}" rel="noopener">Facebook</a>`].filter(Boolean);
$('#contact-list').innerHTML = contact.length ? contact.join('') : '<span>Datos de contacto por definir.</span>';
if ($('#products')) {
 const requested = new URLSearchParams(location.search).get('categoria');
 setCategory(categories.includes(requested) ? requested : 'Todos');
}
const track = $('#featured-track');
if (track) {
 const cards = categories.slice(1).map(c=>shown().find(p=>p.category===c && p.aromas.some(a=>a.available!==false))).filter(Boolean).map(p => `<a class="preview-card" href="tienda.html?categoria=${encodeURIComponent(p.category)}#tienda">
  <img src="${esc(p.image)}" alt="${esc(p.alt)}">
  <span class="preview-category">${esc(p.category)}</span><strong>${esc(p.name)}</strong>
 </a>`).join('');
 track.innerHTML = `<div class="featured-group">${cards}</div>
  <div class="featured-group" aria-hidden="true">${cards.replaceAll('<a ', '<a tabindex="-1" ')}</div>`;
}
renderCart();
