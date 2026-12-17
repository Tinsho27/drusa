// DEMO: sin servidor no existe un acceso realmente seguro. Cambiar este código y conectar autenticación real antes de publicar.
const ADMIN_CODE = 'drusa2026';
const CK = 'drusa-catalog-v1', OK = 'drusa-orders-v1', SK = 'drusa-admin';
const STATUS = ['Pendiente','Confirmado','Entregado','Cancelado'];
const $ = s => document.querySelector(s);
const money = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getOrders = () => { try { const o = JSON.parse(localStorage.getItem(OK) || '[]'); return Array.isArray(o) ? o : []; } catch { return []; } };
const setOrders = o => { try { localStorage.setItem(OK, JSON.stringify(o)); } catch { flash('No se pudo guardar'); } };
let timer, tab = 'resumen';
const flash = m => { const t = $('#toast'); t.textContent = m; t.classList.add('visible'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('visible'), 1800); };
const saveCat = () => { try { localStorage.setItem(CK, JSON.stringify(PRODUCTS)); flash('Cambios guardados'); } catch { flash('No se pudo guardar'); } };

function gate() { const ok = sessionStorage.getItem(SK) === '1'; $('#login').hidden = ok; $('#panel').hidden = !ok; if (ok) render(); }
$('#login-form').addEventListener('submit', e => { e.preventDefault(); if ($('#code').value === ADMIN_CODE) { try { sessionStorage.setItem(SK, '1'); } catch {} gate(); } else $('#login-error').hidden = false; });
$('#logout').addEventListener('click', () => { try { sessionStorage.removeItem(SK); } catch {} location.reload(); });
$('#export').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(PRODUCTS, null, 1)], {type:'application/json'})); a.download = 'catalogo-drusa.json'; a.click(); URL.revokeObjectURL(a.href); });
$('#reset').addEventListener('click', () => { if (confirm('¿Volver al catálogo original? Se pierden los cambios hechos aquí.')) { localStorage.removeItem(CK); location.reload(); } });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });

function render() {
 document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
 $('#view').innerHTML = ({resumen:vSummary, productos:vProducts, pedidos:vOrders})[tab]();
}
function vSummary() {
 const o = getOrders(), sold = o.filter(x => x.status !== 'Cancelado').reduce((s,x) => s + x.total, 0);
 const off = PRODUCTS.reduce((n,p) => n + p.aromas.filter(a => a.available === false).length, 0);
 const card = (n, t) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`;
 return `<div class="stats">${card(o.length,'Pedidos recibidos')}${card(o.filter(x => x.status === 'Pendiente').length,'Pendientes')}${card(money(sold),'Ventas (sin cancelados)')}${card(off,'Aromas agotados')}</div>
 <p class="muted" style="margin-top:20px">Los pedidos y cambios se guardan solo en este navegador. Con un servidor real, aquí verías los de todos los clientes.</p>`;
}
function vProducts() {
 return PRODUCTS.map(p => `<section class="a-card" data-p="${esc(p.id)}"><div class="a-head"><h3>${esc(p.name)}</h3><label class="switch"><input type="checkbox" data-f="visible" ${p.visible !== false ? 'checked' : ''}> Visible en la tienda</label></div>
 <div class="a-grid"><div><h4>Formatos y precios (CLP)</h4>${p.sizes.map((z,i) => `<label class="row">${esc(z.label)}<input type="number" min="0" step="100" data-f="price" data-i="${i}" value="${z.price}"></label>`).join('')}</div>
 <div><h4>Aromas (marca los disponibles y edita su descripción)</h4>${p.aromas.map((a,i) => `<div class="aroma-row"><label class="switch"><input type="checkbox" data-f="avail" data-i="${i}" ${a.available !== false ? 'checked' : ''}> <b>${esc(a.name)}</b></label><input type="text" data-f="desc" data-i="${i}" value="${esc(a.desc)}" aria-label="Descripción de ${esc(a.name)}"><button class="mini danger" data-act="del-aroma" data-i="${i}">Quitar</button></div>`).join('')}
 <div class="add-aroma"><input type="text" placeholder="Nombre del nuevo aroma" data-new aria-label="Nuevo aroma de ${esc(p.name)}"><button class="mini" data-act="add-aroma">Agregar aroma</button></div></div></div></section>`).join('');
}
function vOrders() {
 const o = getOrders(); if (!o.length) return '<div class="table-wrap"><p class="empty-state">Aún no hay pedidos. Aparecerán aquí cuando alguien envíe uno desde la tienda.</p></div>';
 return `<div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th><th></th></tr></thead><tbody>${o.map(x => `<tr><td><b>${esc(x.id)}</b><br><span class="muted">${new Date(x.date).toLocaleString('es-CL')}</span></td><td>${esc(x.name)}<br><span class="muted">${esc(x.contact)}</span></td><td>${x.items.map(i => `${i.qty} × ${esc(i.name)} · ${esc(i.aroma)} · ${esc(i.size)}`).join('<br>')}</td><td>${money(x.total)}</td><td><select data-f="status" data-id="${esc(x.id)}" aria-label="Estado del pedido ${esc(x.id)}">${STATUS.map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button class="mini danger" data-act="del-order" data-id="${esc(x.id)}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>`;
}
$('#view').addEventListener('change', e => {
 const t = e.target, f = t.dataset.f; if (!f) return;
 if (f === 'status') { const o = getOrders(), x = o.find(r => r.id === t.dataset.id); if (x) { x.status = t.value; setOrders(o); flash('Estado actualizado'); } return; }
 const p = PRODUCTS.find(x => x.id === t.closest('[data-p]').dataset.p), i = Number(t.dataset.i);
 if (f === 'visible') p.visible = t.checked;
 else if (f === 'price') p.sizes[i].price = Math.max(0, Math.round(Number(t.value) || 0));
 else if (f === 'avail') p.aromas[i].available = t.checked;
 else if (f === 'desc') p.aromas[i].desc = t.value.trim();
 saveCat();
});
$('#view').addEventListener('click', e => {
 const b = e.target.closest('[data-act]'); if (!b) return;
 const a = b.dataset.act;
 if (a === 'del-order') { if (confirm('¿Eliminar este pedido?')) { setOrders(getOrders().filter(x => x.id !== b.dataset.id)); render(); } return; }
 const sec = b.closest('[data-p]'), p = PRODUCTS.find(x => x.id === sec.dataset.p);
 if (a === 'add-aroma') { const n = sec.querySelector('[data-new]').value.trim(); if (!n) { flash('Escribe el nombre del aroma'); return; } p.aromas.push({name:n, desc:'', available:true}); saveCat(); render(); }
 if (a === 'del-aroma') { if (p.aromas.length < 2) { flash('Cada producto necesita al menos un aroma'); return; } p.aromas.splice(Number(b.dataset.i), 1); saveCat(); render(); }
});
gate();
