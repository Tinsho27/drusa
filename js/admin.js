// Acceso real: el servidor valida correo y contraseña (POST /api/admin/login) y los pedidos vienen de la base de datos.
// El catálogo editable de este panel (precios, aromas, visibilidad) sigue guardándose solo en este navegador.
const CK = 'drusa-catalog-v2', SK = 'drusa-admin-session';
const API = String(window.DRUSA_API_BASE || '').replace(/\/$/, '');
const STATUS = ['Recibido','Preparando','Despachado','Entregado','Cancelado'];
const $ = s => document.querySelector(s);
const money = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let orders = [], ordersTotal = 0, ordersError = '';
const getOrders = () => orders;
let timer, tab = 'resumen';
const flash = m => { const t = $('#toast'); t.textContent = m; t.classList.add('visible'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('visible'), 1800); };
const saveCat = () => { try { localStorage.setItem(CK, JSON.stringify(PRODUCTS)); flash('Cambios guardados'); } catch { flash('No se pudo guardar'); } };

function session() { try { const s = JSON.parse(sessionStorage.getItem(SK) || 'null'); if (s && typeof s.token === 'string' && Date.parse(s.expiresAt) > Date.now()) return s; } catch {} return null; }
async function api(path, { method = 'GET', body } = {}) {
 const s = session();
 try {
  const r = await fetch(API + path, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(s && { Authorization: 'Bearer ' + s.token }) }, body: body && JSON.stringify(body) });
  let data = null; try { data = await r.json(); } catch {}
  return { status: r.status, data };
 } catch { return { status: 0, data: null }; }
}
async function loadOrders() {
 ordersError = '';
 const r = await api('/api/admin/orders?limit=100');
 if (r.status === 401) { try { sessionStorage.removeItem(SK); } catch {} location.reload(); return; }
 if (r.status === 200) { orders = r.data.orders || []; ordersTotal = r.data.total || orders.length; }
 else ordersError = r.status === 0 ? 'No pudimos conectar con el servidor.' : 'No se pudieron cargar los pedidos.';
}
function gate() { const ok = Boolean(session()); $('#login').hidden = ok; $('#panel').hidden = !ok; if (ok) { render(); loadOrders().then(render); } }
$('#login-form').addEventListener('submit', async e => {
 e.preventDefault();
 const btn = e.currentTarget.querySelector('[type="submit"]'), err = $('#login-error');
 btn.disabled = true; err.hidden = true;
 const r = await api('/api/admin/login', { method: 'POST', body: { email: $('#email').value.trim(), password: $('#code').value } });
 btn.disabled = false;
 if (r.status === 200) { try { sessionStorage.setItem(SK, JSON.stringify({ token: r.data.token, expiresAt: r.data.expiresAt })); } catch {} $('#code').value = ''; gate(); return; }
 err.textContent = r.status === 0 ? 'No pudimos conectar con el servidor.' : r.status === 429 ? 'Demasiados intentos. Intenta más tarde.' : 'Correo o contraseña incorrectos.';
 err.hidden = false;
});
$('#logout').addEventListener('click', () => { try { sessionStorage.removeItem(SK); } catch {} location.reload(); });
$('#export').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(PRODUCTS, null, 1)], {type:'application/json'})); a.download = 'catalogo-drusa.json'; a.click(); URL.revokeObjectURL(a.href); });
$('#reset').addEventListener('click', () => { if (confirm('¿Volver al catálogo original? Se pierden los cambios hechos aquí.')) { localStorage.removeItem(CK); location.reload(); } });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); if (tab !== 'productos') loadOrders().then(render); } });

function render() {
 document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
 $('#view').innerHTML = ({resumen:vSummary, productos:vProducts, pedidos:vOrders})[tab]();
}
function vSummary() {
 const o = getOrders(), sold = o.filter(x => x.status !== 'Cancelado').reduce((s,x) => s + x.totalCLP, 0);
 const off = PRODUCTS.reduce((n,p) => n + p.aromas.filter(a => a.available === false).length, 0);
 const card = (n, t) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`;
 return `<div class="stats">${card(o.length,'Pedidos recibidos')}${card(o.filter(x => x.status === 'Recibido').length,'Por atender')}${card(money(sold),'Ventas (sin cancelados)')}${card(off,'Aromas agotados')}</div>
 <p class="muted" style="margin-top:20px">${ordersError ? esc(ordersError) + ' ' : ''}Los pedidos vienen del servidor. Los cambios de productos de este panel se guardan solo en este navegador.</p>`;
}
function vProducts() {
 return PRODUCTS.map(p => `<section class="a-card" data-p="${esc(p.id)}"><div class="a-head"><h3>${esc(p.name)}</h3><label class="switch"><input type="checkbox" data-f="visible" ${p.visible !== false ? 'checked' : ''}> Visible en la tienda</label></div>
 <div class="a-grid"><div><h4>Formatos y precios (CLP)</h4>${p.sizes.map((z,i) => `<label class="row">${esc(z.label)}<input type="number" min="0" step="100" data-f="price" data-i="${i}" value="${z.price}"></label>`).join('')}</div>
 <div><h4>Aromas (marca los disponibles y edita su descripción)</h4>${p.aromas.map((a,i) => `<div class="aroma-row"><label class="switch"><input type="checkbox" data-f="avail" data-i="${i}" ${a.available !== false ? 'checked' : ''}> <b>${esc(a.name)}</b></label><input type="text" data-f="desc" data-i="${i}" value="${esc(a.desc)}" aria-label="Descripción de ${esc(a.name)}"><button class="mini danger" data-act="del-aroma" data-i="${i}">Quitar</button></div>`).join('')}
 <div class="add-aroma"><input type="text" placeholder="Nombre del nuevo aroma" data-new aria-label="Nuevo aroma de ${esc(p.name)}"><button class="mini" data-act="add-aroma">Agregar aroma</button></div></div></div></section>`).join('');
}
function vOrders() {
 const o = getOrders(); if (!o.length) return `<div class="table-wrap"><p class="empty-state">${ordersError ? esc(ordersError) : 'Aún no hay pedidos registrados en el servidor.'}</p></div>`;
 return `<div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Despacho</th><th>Total</th><th>Pago</th><th>Estado</th></tr></thead><tbody>${o.map(x => `<tr><td><b>#${esc(x.id)}</b><br><span class="muted">${new Date(x.date).toLocaleString('es-CL')}</span></td><td>${esc(x.customer.name)}<br><span class="muted">${esc(x.customer.email)}</span></td><td>${esc(x.shippingAddress.address)}<br><span class="muted">${esc(x.shippingAddress.communeRegion)}</span></td><td>${money(x.totalCLP)}</td><td>${esc(x.paymentStatus)}</td><td><select data-f="status" data-id="${esc(x.id)}" aria-label="Estado del pedido ${esc(x.id)}">${STATUS.map(st => `<option ${st === x.status ? 'selected' : ''}>${st}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>${ordersTotal > o.length ? `<p class="muted">Se muestran los últimos ${o.length} de ${ordersTotal} pedidos.</p>` : ''}`;
}
$('#view').addEventListener('change', e => {
 const t = e.target, f = t.dataset.f; if (!f) return;
 if (f === 'status') { api('/api/admin/orders/' + encodeURIComponent(t.dataset.id), { method: 'PATCH', body: { estadoPedido: t.value } }).then(r => { if (r.status === 200) flash('Estado actualizado'); else { flash((r.data && r.data.error && r.data.error.message) || 'No se pudo actualizar'); loadOrders().then(render); } }); return; }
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
  const sec = b.closest('[data-p]'), p = PRODUCTS.find(x => x.id === sec.dataset.p);
 if (a === 'add-aroma') { const n = sec.querySelector('[data-new]').value.trim(); if (!n) { flash('Escribe el nombre del aroma'); return; } p.aromas.push({name:n, desc:'', available:true}); saveCat(); render(); }
 if (a === 'del-aroma') { if (p.aromas.length < 2) { flash('Cada producto necesita al menos un aroma'); return; } p.aromas.splice(Number(b.dataset.i), 1); saveCat(); render(); }
});
gate();
