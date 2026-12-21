// Acceso real: el servidor valida correo y contraseña (POST /api/admin/login) y los pedidos vienen de la base de datos.
// El catálogo editable de este panel (precios, aromas, visibilidad) sigue guardándose solo en este navegador.
const CK = 'drusa-catalog-v2', SK = 'drusa-admin-session';
const API = String(window.DRUSA_API_BASE || '').replace(/\/$/, '');
const STATUS = ['Recibido','Preparando','Despachado','Entregado','Cancelado'];
const $ = s => document.querySelector(s);
const money = v => new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let loading=true;
let orders = [], ordersTotal = 0, ordersError = '';
const getOrders = () => orders;
let timer, tab = 'resumen';
const flash = m => { const t = $('#toast'); t.textContent = m; t.classList.add('visible'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('visible'), 1800); };
const saveCat = () => { try { localStorage.setItem(CK, JSON.stringify(PRODUCTS)); flash('Guardado en este navegador'); } catch { flash('No se pudo guardar'); } };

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
function gate() { const ok = Boolean(session()); $('#login').hidden = ok; $('#panel').hidden = !ok; if (ok) { render(); refresh(); } }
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

function fields(p){ return `<div class="a-grid"><div><h4>Formatos y precios (CLP)</h4>${p.sizes.map((z,i) => `<label class="row">${esc(z.label)}<input type="number" min="0" step="1" required data-f="price" data-i="${i}" value="${z.price}"></label>`).join('')}</div>
 <div><h4>Aromas (marca los disponibles y edita su descripción)</h4>${p.aromas.map((a,i) => `<div class="aroma-row"><label class="switch"><input type="checkbox" data-f="avail" data-i="${i}" ${a.available !== false ? 'checked' : ''}> <b>${esc(a.name)}</b></label><input type="text" data-f="desc" data-i="${i}" value="${esc(a.desc)}" aria-label="Descripción de ${esc(a.name)}"><button class="mini danger" data-act="del-aroma" data-i="${i}">Quitar</button></div>`).join('')}
 <div class="add-aroma"><input type="text" placeholder="Nombre del nuevo aroma" data-new aria-label="Nuevo aroma de ${esc(p.name)}"><button class="mini" data-act="add-aroma">Agregar aroma</button></div></div></div>`; }
let request=0;
async function refresh(){
 const n=++request;
 loading=true;
 render();
 await loadOrders();
 if(n!==request)return;
 loading=false;
 if(tab!=='productos' && tab!=='informes') render();
}
function go(section,filter=''){
 tab=section;
 render();
 if(filter && $('#filter')){ $('#filter').value=filter; filterRows(); }
 window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tab]');
 if(b) go(b.dataset.tab,b.dataset.filter);
 if(e.target.closest('#refresh'))refresh();
});
function render(){
 document.querySelectorAll('nav [data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false'));
 $('#tools').hidden=tab!=='productos';
 $('#view').innerHTML=({resumen:overview,productos:catalog,pedidos:orderList,informes:reports})[tab]();
}
const notice=()=>loading?'Cargando pedidos…':ordersError|| (ordersTotal>orders.length?`Últimos ${orders.length} de ${ordersTotal} pedidos`:'');
const reload='<button id="refresh">↻ Actualizar</button>';
const heading=(title,action='')=>`<div class="bar"><h1>${title}</h1>${action}</div>`;
function overview(){
 const count=status=>loading||ordersError?'—':orders.filter(o=>o.status===status).length;
 const pending=orders.filter(o=>o.status==='Recibido');
 return heading('Resumen',reload)+`
 <section class="hero"><small>GESTIÓN DE TIENDA</small><h2>¿Por dónde empezamos?</h2>
 <button class="primary" data-tab="pedidos" data-filter="Recibido">Ver pedidos nuevos →</button>
 <button data-tab="productos">Editar productos</button></section>
 <div class="stats">${[['Recibido','Por atender'],['Preparando','En preparación'],['Despachado','En camino']].map(([key,label])=>`<button data-tab="pedidos" data-filter="${key}">${label}<strong>${count(key)}</strong></button>`).join('')}
 <button data-tab="pedidos">Pedidos vigentes (incluye pendientes)<strong>${loading||ordersError?'—':money(orders.reduce((n,o)=>n+(o.status==='Cancelado'?0:Number(o.totalCLP)),0))}</strong></button></div>
 <div class="bar"><h2>Pedidos por atender</h2><button data-tab="pedidos">Ver todos →</button></div>
 <p role="status">${esc(notice())}</p>
 ${loading||ordersError?'':pending.slice(0,4).map(order).join('')||'<p class="empty">Estás al día. No hay pedidos nuevos.</p>'}`;
}
function search(label,options){
 return `<div class="search"><input type="search" id="query" aria-label="${label}" placeholder="${label}"><select id="filter" aria-label="Filtrar resultados">${options.map((o,i)=>`<option value="${i?esc(o):''}">${esc(o)}</option>`).join('')}</select></div><p id="results" role="status"></p>`;
}
function catalog(){
 return heading('Productos','<button class="primary" id="add-product">+ Agregar producto</button>')+`<p class="info">Los cambios se guardan solo en este navegador. No se publican en la tienda de tus clientes.</p>
 ${search('Buscar producto o aroma',['Todas las categorías',...new Set(PRODUCTS.map(p=>p.category))])}
 ${PRODUCTS.map(p=>`<details class="item" data-p="${esc(p.id)}" data-group="${esc(p.category)}">
 <summary><img loading="lazy" alt="" src="${esc(p.image)}"><b>${esc(p.name)}</b><span class="visibility">${p.visible===false?'Oculto':'Visible'}</span></summary>
 <label><input type="checkbox" data-f="visible" ${p.visible===false?'':'checked'}> Mostrar en mi vista local</label>
 ${fields(p)}</details>`).join('')}`;
}
function order(o){
 return `<article class="item" data-group="${esc(o.status)}">
 <div><b>#${esc(o.id)}</b><small>${new Date(o.date).toLocaleDateString('es-CL')}</small></div>
 <div>${esc(o.customer.name)}<small>${esc(o.customer.email)}</small></div>
 <div>${esc(o.shippingAddress.address)}<small>${esc(o.shippingAddress.communeRegion)}</small></div>
 <div><b>${money(o.totalCLP)}</b><small>Pago · ${esc(o.paymentStatus)}</small></div>
 <select data-id="${esc(o.id)}" data-f="status" aria-label="Estado del pedido ${esc(o.id)}">${STATUS.map(st=>`<option ${st===o.status?'selected':''}>${st}</option>`).join('')}</select></article>`;
}
function orderList(){
 return heading('Pedidos',reload)+`<p role="status">${esc(notice())}</p>`+(loading||ordersError?'':orders.length?search('Buscar número, cliente o correo',['Todos los estados',...STATUS])+orders.map(order).join(''):'<p class="empty">Aquí aparecerán tus pedidos.</p>');
}
function filterRows(){
 const normalize=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let count=0;
 document.querySelectorAll('.item').forEach(row=>{
 row.hidden=!!($('#filter').value && row.dataset.group!==$('#filter').value)||!normalize(row.textContent).includes(normalize($('#query').value.trim()));
 if(!row.hidden)count++;
 });
 $('#results').textContent=count?count+' resultado'+(count===1?'':'s'):'Sin resultados. Prueba otra búsqueda o cambia el filtro.';
}
$('#view').addEventListener('input',e=>{if(e.target.matches('#query,#filter'))filterRows()});
async function updateOrder(t){
 const o=orders.find(o=>String(o.id)===t.dataset.id);
 const next=t.value;
 if(!confirm(`¿Cambiar el pedido #${o.id} de «${o.status}» a «${next}»?`)){t.value=o.status;return}
 t.disabled=true;
 const r=await api('/api/admin/orders/'+encodeURIComponent(o.id),{method:'PATCH',body:{estadoPedido:next}});
 t.disabled=false;
 if(r.status!==200){t.value=o.status;flash('No se pudo actualizar el pedido');return}
 o.status=next;
 t.closest('article').dataset.group=next;
 if(tab==='resumen') render();
 else if(tab==='pedidos' && $('#filter')) filterRows();
 flash('Estado actualizado');
}

$('#view').addEventListener('change', e => {
 const t = e.target, f = t.dataset.f; if (!f) return;
 if (f === "status") return updateOrder(t);
 const p = PRODUCTS.find(x => x.id === t.closest('[data-p]').dataset.p), i = Number(t.dataset.i);
 if (f === 'price' && !t.reportValidity()) { t.value=p.sizes[i].price; return; }
 if (f === 'visible') p.visible = t.checked;
 else if (f === 'price') p.sizes[i].price = Math.max(0, Math.round(Number(t.value) || 0));
 else if (f === 'avail') p.aromas[i].available = t.checked;
 else if (f === 'desc') p.aromas[i].desc = t.value.trim();
 saveCat();
 const label=t.closest("details").querySelector(".visibility"); label.textContent=p.visible===false?"Oculto":"Visible";
});
$('#view').addEventListener('click', e => {
 const b = e.target.closest('[data-act]'); if (!b) return;
 const a = b.dataset.act;
  const sec = b.closest('[data-p]'), p = PRODUCTS.find(x => x.id === sec.dataset.p);
 if (a === 'add-aroma') { const n = sec.querySelector('[data-new]').value.trim(); if (!n) { flash('Escribe el nombre del aroma'); return; } p.aromas.push({name:n, desc:'', available:true}); saveCat(); sec.querySelector(".a-grid").outerHTML=fields(p); sec.querySelector("[data-new]").focus(); }
 if (a === 'del-aroma') { if (p.aromas.length < 2) { flash('Cada producto necesita al menos un aroma'); return; } if(!confirm("¿Quitar este aroma del producto?")) return; p.aromas.splice(Number(b.dataset.i), 1); saveCat(); sec.querySelector(".a-grid").outerHTML=fields(p); sec.querySelector("[data-new]").focus(); }
});
gate();

const creator=document.createElement('dialog');
creator.id='creator';
creator.setAttribute('aria-labelledby','create-title');
creator.innerHTML=`<form id="new-product">
 <div class="bar"><h2 id="create-title">Agregar producto</h2><button type="button" id="dismiss" aria-label="Cerrar">✕</button></div>
 <p class="info">Solo se guardará en este navegador. No se publicará en la tienda.</p>
 <div class="create-grid">
 <div class="preview">
 <div class="photo-box"><span>Vista previa</span><img hidden alt="Foto del producto"></div>
 <b id="preview-name">Nombre del producto</b><span id="preview-price">Precio en pesos</span>
 <label>Foto del producto<input required type="file" accept="image/jpeg,image/png,image/webp" id="photo"></label>
 <small>JPG, PNG o WebP · Máximo 10 MB</small>
 </div>
 <div class="inputs">
 <label>Nombre<input required maxlength="100" id="product-name" placeholder="Ej. Vela de lavanda"></label>
 <label>Categoría<select id="category" required><option value="">Elige una categoría</option>${[...new Set(PRODUCTS.map(p=>p.category))].map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
 <div class="pair"><label>Precio (CLP)<input required type="number" min="1" max="999999999" step="1" id="price" placeholder="12990"></label>
 <label>Formato<input required maxlength="40" id="format" placeholder="Ej. 200 g o Unidad"></label></div>
 <label>Aroma (opcional)<input id="scent" maxlength="70" placeholder="Ej. Lavanda"></label>
 <label>Descripción (opcional)<textarea id="description" rows="3" maxlength="800" placeholder="¿Qué lo hace especial?"></textarea></label>
 </div></div>
 <p role="alert" id="create-error" class="err"></p>
 <div class="actions"><button type="button" id="cancel">Cancelar</button><button class="primary" id="create-save">Guardar producto</button></div>
 </form>`;
document.body.append(creator);
const form=$('#new-product'), photo=$('#photo'), preview=$('.photo-box img');
let photoVersion=0, picture='';
function updatePreview(){
 $('#preview-name').textContent=$('#product-name').value.trim()||'Nombre del producto';
 $('#preview-price').textContent=$('#price').value?money($('#price').value):'Precio en pesos';
}
$('#view').addEventListener('click',e=>{
 if(!e.target.closest('#add-product'))return;
 form.reset();updatePreview();picture='';photoVersion++;
 preview.hidden=true;preview.removeAttribute('src');
 $('#create-error').textContent='';$('#create-save').disabled=false;
 creator.showModal();creator.scrollTop=0;
});
$('#cancel').onclick=$('#dismiss').onclick=()=>creator.close();
form.addEventListener('input',updatePreview);
photo.onchange=async()=>{
 const version=++photoVersion,file=photo.files[0];
 picture='';preview.hidden=true;$('#create-error').textContent='';
 $('#create-save').disabled=!!file;
 if(!file)return;
 try{
  if(file.size>10*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error();
  const bitmap=await createImageBitmap(file);
  if(version!==photoVersion){bitmap.close();return}
  const canvas=document.createElement('canvas'),scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  picture=canvas.toDataURL('image/webp',.8);
  preview.src=picture;preview.hidden=false;
 }catch{
  if(version!==photoVersion)return;
  photo.value='';$('#create-error').textContent='Elige una foto JPG, PNG o WebP de hasta 10 MB.';
  photo.focus();
 }finally{if(version===photoVersion)$('#create-save').disabled=false}
};
form.onsubmit=e=>{
 e.preventDefault();
 if(!picture)return;
 const name=$('#product-name').value.trim(),label=$('#format').value.trim();
 const error=$('#create-error');
 if(!name||!label){error.textContent='Completa el nombre y el formato.';return}
 if(PRODUCTS.some(p=>p.name.toLowerCase()===name.toLowerCase())){
  error.textContent='Ya existe un producto con ese nombre. Usa otro nombre o edita el existente.';return;
 }
 const product={id:'local-'+crypto.randomUUID(),name,category:$('#category').value,image:picture,alt:name,
 tagline:$('#scent').value.trim(),description:$('#description').value.trim(),usage:[],visible:true,
 sizes:[{label,price:Number($('#price').value)}],aromas:[{name:$('#scent').value.trim()||'Original',desc:'',available:true}]};
 try{localStorage.setItem(CK,JSON.stringify([product,...PRODUCTS]))}
 catch{error.textContent='No se pudo guardar. Comprueba el espacio del navegador o prueba con una foto más pequeña.';return}
 PRODUCTS.unshift(product);creator.close();go('productos');
 $('.item summary').focus();flash('Producto agregado en este navegador');
};

const chileDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'});
function monthKey(date){return chileDate.format(date).slice(0,7)}
function reports(){
 return heading('Informes mensuales')+`
 <form id="period" class="item">
 <label>Mes del pedido<input type="month" name="month" value="${monthKey(new Date())}" required pattern="[0-9]{4}-(0[1-9]|1[0-2])"></label>
 <button class="primary">Generar informe</button>
 <p>Incluye todos los pedidos del mes, incluso los cancelados. Después puedes imprimir o guardar el informe en PDF.</p>
 </form><div id="report" aria-live="polite"></div>`;
}
$('#view').addEventListener('change',e=>{
 if(e.target.name==='month')$('#report').replaceChildren();
});
$('#view').addEventListener('submit',async e=>{
 if(e.target.id!=='period')return;
 e.preventDefault();
 const picker=e.target.elements.month,month=picker.value,button=e.target.querySelector('button'),output=$('#report');
 button.disabled=picker.disabled=true;
 const found=[],seen=new Set();
 let total;
 try{
  do{
   output.textContent='Revisando pedidos… '+seen.size;
   const {status,data}=await api('/api/admin/orders?limit=100&offset='+seen.size);
   if(!output.isConnected)return;
   if(status!==200||!Array.isArray(data?.orders)||!Number.isSafeInteger(Number(data.total)))throw Error();
   total??=Number(data.total);
   if(Number(data.total)!==total||(!data.orders.length&&seen.size<total))throw Error();
   for(const o of data.orders){
    if(seen.has(String(o.id))||!o.date||!Number.isFinite(Number(o.totalCLP)))throw Error();
    seen.add(String(o.id));
    if(monthKey(new Date(o.date))===month)found.push(o);
   }
  }while(seen.size<total);
  if(seen.size!==total)throw Error();
  output.innerHTML=monthlyReport(month,found.sort((a,b)=>new Date(a.date)-new Date(b.date)));
  output.querySelector('button').onclick=()=>{
   const previous=document.title;
   document.title='Drusa-pedidos-'+month;
   window.print();
   document.title=previous;
  };
 }catch{
  output.textContent='No pudimos comprobar todos los pedidos. Revisa tu conexión y vuelve a generar el informe.';
 }finally{button.disabled=picker.disabled=false}
});
function monthlyReport(month,rows){
 const period=new Date(month+'-01T12:00Z').toLocaleDateString('es-CL',{month:'long',year:'numeric',timeZone:'America/Santiago'});
 const active=rows.filter(x=>x.status!=='Cancelado');
 const sum=state=>money(active.reduce((n,x)=>n+(x.paymentStatus===state?Number(x.totalCLP):0),0));
 const day=d=>chileDate.format(new Date(d)).split('-').reverse().join('/');
 const metric=(label,value)=>`<div>${label}<strong>${value}</strong></div>`;
 return `<div class="bar"><button class="primary">Imprimir o guardar PDF</button></div>
 <section id="sheet"><div class="logo">DRÛSA</div><h2>Informe mensual de pedidos</h2>
 <p><b>${period}</b> · Generado el ${day(new Date())} · Hora de Chile continental</p>
 <div class="stats">${metric('Pedidos totales',rows.length)}${metric('Cancelados',rows.length-active.length)}${metric('Pagado',sum('Pagado'))}${metric('Pendiente de pago',sum('Pendiente'))}</div>
 <p>Montos en pesos chilenos, con despacho incluido. Los importes pagados y pendientes excluyen pedidos cancelados. El mes corresponde a la fecha del pedido, no a la del pago.</p>
 ${rows.length?`<div class="ledger"><table><thead><tr>${['Pedido','Fecha','Cliente','Estado','Pago','Total'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(o=>`<tr>${['#'+o.id,day(o.date),o.customer.name,o.status,o.paymentStatus,money(o.totalCLP)].map(v=>'<td>'+esc(v)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`:'<p>No se registraron pedidos en este mes.</p>'}
 </section>`;
}

$('#reveal').onclick=()=>{
 const show=$('#code').type==='password';
 $('#code').type=show?'text':'password';
 $('#reveal').textContent=show?'Ocultar':'Mostrar';
 $('#reveal').setAttribute('aria-label',$('#reveal').textContent+' contraseña');
};
