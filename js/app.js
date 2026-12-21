// Capture image events even for cards inserted by filters or lazy loading.
function finishImage(event) {
 const image = event.target;
 if (image instanceof HTMLImageElement) image.classList.remove('skeleton');
}
document.addEventListener('load', finishImage, true);
document.addEventListener('error', finishImage, true);
for (const image of document.querySelectorAll('img.skeleton')) {
 if (image.complete) image.classList.remove('skeleton');
}

function setDetailImage(src) {
 const image = document.querySelector('#detail-photo');
 if (image.getAttribute('src') === src) return;
 image.src = src;
 image.classList.toggle('skeleton', !image.complete);
}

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
$('#cat-grid').innerHTML = categories.slice(1).map(c => { const p = shown().find(x => x.category === c); return `<button class="cat" data-cat="${esc(c)}"><img class="skeleton" src="${p.image}" alt=""><b>${esc(c)}</b><span>Ver categoría</span></button>`; }).join('');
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
  const prices = p.sizes.map(z=>z.price);
  const off = p.aromas.every(a=>a.available===false);
  const title = p.name.startsWith(p.category+' · ') ? p.name.slice(p.category.length+3) : p.name;
  return `<article class="product">
   <button type="button" class="product-open" data-detail="${esc(p.id)}" aria-haspopup="dialog">
    <span class="product-media"><img class="skeleton" loading="lazy" src="${esc(p.image)}" alt="">
     ${off?'<span class="sold">Agotado</span>':''}</span>
    <span class="product-teaser">
     <span class="product-cat">${esc(p.category)}</span>
     <span class="product-title">${esc(title)}</span>
     <span class="product-preview-price">${new Set(prices).size>1?'Desde ':''}${money(Math.min(...prices))}</span>
     <span class="product-teaser-action">Ver producto <span aria-hidden="true">→</span></span>
    </span>
   </button></article>`;
 }).join('');
}
$('#search')?.addEventListener('input', renderProducts);

const detail = $('#product-dialog');
if (detail) {
 const content = $('#product-dialog-content');
 const close = $('#close-product-dialog');
 let p, s, images;
 function update() {
  const aroma=p.aromas[s.aroma], size=p.sizes[s.size];
  const current=photo(p,aroma,s.size);
  setDetailImage(current);
  $('#detail-photo').alt=[p.name,aroma.name,size.label].join(' · ');
  content.querySelectorAll('[data-pic]').forEach(b=>b.setAttribute('aria-pressed',images[b.dataset.pic]===current));
  $('#detail-aroma').textContent=aroma.desc || '';
  $('#detail-price').textContent=money(size.price);
  const off=aroma.available===false;
  $('#detail-stock').textContent=off?'Agotado':'Disponible';
  $('#detail-add').disabled=off;
  $('#detail-add').textContent=off?'Agotado':'Agregar a la bolsa';
  $('#detail-qty').disabled=off;
 }
 function options(kind,label,items,index) {
  return `<fieldset><legend>${esc(label)}</legend><div class="chips">${items.map((item,i)=>
   `<label class="chip"><input type="radio" name="${kind}" value="${i}" ${index===i?'checked':''} ${item.available===false?'disabled':''}><span>${esc(item.name || item.label)}${item.available===false?' · agotado':''}</span></label>`).join('')}</div></fieldset>`;
 }
 $('#products').addEventListener('click',e=>{
  const card=e.target.closest('[data-detail]');
  if(!card) return;
  p=find(card.dataset.detail);
  s=sel[p.id];
  images=[...new Set([p.image,...p.aromas.map(a=>a.image),...p.sizes.map(z=>z.image)].filter(Boolean))];
  content.innerHTML=`<div class="product-dialog-layout">
   <div class="gallery"><img id="detail-photo" alt="">
   ${images.length>1?`<div class="thumbs">${images.map((src,i)=>`<button type="button" data-pic="${i}" aria-label="Ver fotografía ${i+1}"><img alt="" src="${esc(src)}"></button>`).join('')}</div>`:''}</div>
   <form class="product-dialog-info">
    <p class="product-cat">${esc(p.category)}</p>
    <h2 id="product-dialog-title">${esc(p.name)}</h2>
    <div class="detail-line" aria-live="polite"><strong id="detail-price"></strong><span id="detail-stock"></span></div>
    ${p.tagline?`<p class="tagline">${esc(p.tagline)}</p>`:''}
    <p class="desc">${esc(p.description)}</p>
    ${p.aromas.length>1?options('aroma',p.kind||'Aroma',p.aromas,s.aroma):''}
    <p id="detail-aroma"></p>
    ${p.sizes.length>1 || p.sizes[0].label!=='Unidad'?options('size','Formato',p.sizes,s.size):''}
    <div class="buy-actions"><label class="product-quantity"><span>Cantidad</span><input id="detail-qty" type="number" inputmode="numeric" required min="1" max="99" value="1"></label>
     <button class="add-button" id="detail-add" type="submit"></button></div>
    <p role="alert" id="limit-msg"></p>
    ${p.usage.length?`<details><summary>Cómo usarlo</summary><ul>${p.usage.map(u=>`<li>${esc(u)}</li>`).join('')}</ul></details>`:''}
   </form></div>`;
  update();
  detail.showModal();
  detail.scrollTop=0;
  close.focus({preventScroll:true});
 });
 content.addEventListener('change',e=>{
  if(e.target.type==='radio') {
   s[e.target.name]=Number(e.target.value);
   update();
  }
  $('#limit-msg').textContent='';
 });
 content.addEventListener('click',e=>{
  const b=e.target.closest('[data-pic]');
  if(!b) return;
  const src=images[b.dataset.pic];
  const kind=p.sizes.length>1?'size':'aroma';
  const items=kind==='size'?p.sizes:p.aromas;
  const index=items.findIndex(x=>x.image===src && x.available!==false);
  if(index>=0 && photo(p,p.aromas[s.aroma],s.size)!==src) {
   const input=content.querySelector(`input[name="${kind}"][value="${index}"]`);
   if(input) input.click();
  }
  setDetailImage(src);
  $('#detail-photo').alt=p.name+' · foto '+(Number(b.dataset.pic)+1);
  content.querySelectorAll('[data-pic]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 });
 content.addEventListener('submit',e=>{
  e.preventDefault();
  if(p.aromas[s.aroma].available===false) return;
  const qty=$('#detail-qty').valueAsNumber, aroma=p.aromas[s.aroma].name, size=s.size;
  const ex=cart.find(i=>i.id===p.id && i.aroma===aroma && i.size===size);
  if((ex?.qty||0)+qty>99) {
   $('#limit-msg').textContent='Máximo 99 unidades por variante. Ya tienes '+ex.qty+' en la bolsa.';
   return;
  }
  if(ex) ex.qty+=qty;
  else cart.push({id:p.id,aroma,size,qty});
  save();
  detail.close();
  toast(`${qty} × ${p.name} en tu bolsa`);
 });
 close.addEventListener('click',()=>detail.close());
 detail.addEventListener('click',e=>{
  const r=detail.getBoundingClientRect();
  if(e.target===detail && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) detail.close();
 });
}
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
if ($('#products')) {
 const requested = new URLSearchParams(location.search).get('categoria');
 setCategory(categories.includes(requested) ? requested : 'Todos');
}
const track = $('#featured-track');
if (track) {
 const cards = categories.slice(1).map(c=>shown().find(p=>p.category===c && p.aromas.some(a=>a.available!==false))).filter(Boolean).map(p => `<a class="preview-card" href="tienda.html?categoria=${encodeURIComponent(p.category)}#tienda">
  <img class="skeleton" src="${esc(p.image)}" alt="${esc(p.alt)}">
  <span class="preview-category">${esc(p.category)}</span><strong>${esc(p.name)}</strong>
 </a>`).join('');
 track.innerHTML = `<div class="featured-group">${cards}</div>
  <div class="featured-group" aria-hidden="true">${cards.replaceAll('<a ', '<a tabindex="-1" ')}</div>`;
}
renderCart();
if (new URLSearchParams(location.search).get('abrir') === 'bolsa') $('#open-cart')?.click();
