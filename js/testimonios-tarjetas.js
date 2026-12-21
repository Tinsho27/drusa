// Transcripciones de las tres láminas del carrusel de https://www.drusa.cl/.
// Se conserva la valoración mostrada en cada lámina.
(() => {
 const reviews = [
  ['Caro','Fragancia para el salón','Holis como están? Nose si te acuerdas pero en una feria de barrio Italia yo te pedí una fragancia pero en formato grande. Y ya se me acabó 🥹 podría pedirlo de nuevo? Mis clientas aman el aroma de mi salón'],
  ['Jacque','Aceite','Hola Lorena muchas gracias.\n\nEstoy feliz me están haciendo efecto el aceite para el dolor un gran abrazo.'],
  ['Anónimo','Aroma para dormir','Holaaaa. Estamos felices con nuestro aroma para dormir. Los niños se despiertan menos en la noche.\n\nTe queremos encargar, pero en un formato más grande 🙏🏻🙏🏻🙏🏻🙏🏻🙏🏻']
 ];
 const main=document.querySelector('main');
 if(!main || document.querySelector('#testimonios')) return;
 const section=document.createElement('section');
 section.id='testimonios';
 section.setAttribute('aria-labelledby','reviews-title');
 section.innerHTML=`<style>
 #testimonios{padding:clamp(42px,6vw,88px) 6%;color:var(--ink);background:var(--panel)}
 #testimonios .reviews-top{display:flex;justify-content:space-between;gap:16px;align-items:center;margin-bottom:28px}
 #testimonios h2{font:500 clamp(30px,4vw,52px)/1.14 var(--serif);margin:0}
 #testimonios .reviews-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
 #testimonios article{display:flex;flex-direction:column;gap:18px;background:linear-gradient(145deg,#fff,var(--panel));border:1px solid #a6a9c880;border-radius:20px;padding:clamp(20px,2.2vw,36px)}
 #testimonios .rating{letter-spacing:3px;color:var(--accent);font-size:17px}
 #testimonios h3{font:500 25px/1.2 var(--serif);margin:0}
 #testimonios article p{white-space:pre-line;font-size:16px;line-height:1.65;margin:0}
 #testimonios .signature{display:flex;align-items:center;gap:12px;margin-top:auto;padding-top:18px;border-top:1px solid #a6a9c866;font-size:15px}
 #testimonios .initial,#testimonios button{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--bg2);color:var(--accent);font:500 21px var(--serif)}
 #testimonios .reviews-buttons{display:none}
 #testimonios .reviews-note{color:var(--muted);font-size:13px;margin:18px 0 0}
 #testimonios .reviews-note a{text-decoration:underline;text-underline-offset:3px}
 @media(max-width:900px){
 #testimonios .reviews-list{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;scrollbar-width:none}
 #testimonios article{flex:0 0 100%;scroll-snap-align:start}
 #testimonios .reviews-buttons{display:flex;gap:6px;align-items:center}
 #testimonios button{border:1px solid var(--line);background:transparent;font:20px var(--sans)}
 #testimonios button:disabled{opacity:.35;cursor:default}
 #testimonios .reviews-top{flex-wrap:wrap}
 }
 </style>
 <div class="reviews-top"><div><p class="eyebrow">Testimonios</p><h2 id="reviews-title">Experiencias con DRÛSA</h2></div>
 <div class="reviews-buttons"><button aria-label="Testimonio anterior" type="button">←</button><span class="sr-only" aria-live="polite"></span><button aria-label="Testimonio siguiente" type="button">→</button></div></div>
 <div class="reviews-list"></div>
 <p class="reviews-note">Testimonios publicados en <a href="https://www.drusa.cl/" target="_blank" rel="noopener">drusa.cl</a>.</p>`;
 const list=section.querySelector('.reviews-list');
 for(const [name,title,body] of reviews){
  const card=document.createElement('article');
  card.innerHTML='<span class="rating" role="img" aria-label="5 de 5 estrellas">★★★★★</span><h3></h3><p></p><div class="signature"><span class="initial" aria-hidden="true"></span><strong></strong></div>';
  card.querySelector('h3').textContent=title;
  card.querySelector('p').textContent=body;
  card.querySelector('.initial').textContent=name[0];
  card.querySelector('strong').textContent=name;
  list.append(card);
 }
 const about=main.querySelector('#esencia');
 if(about) about.after(section); else main.append(section);
 const [prev,next]=section.querySelectorAll('button');
 const status=section.querySelector('[aria-live]');
 let current=0;
 function sync(){
  current=Math.round(list.scrollLeft/(list.clientWidth+12));
  prev.disabled=current<=0;
  next.disabled=current>=reviews.length-1;
  const label='Testimonio '+(current+1)+' de '+reviews.length;
  if(status.textContent!==label) status.textContent=label;
 }
 function move(delta){
  list.scrollTo({left:(current+delta)*(list.clientWidth+12),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 prev.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 list.addEventListener('scroll',sync,{passive:true});
 window.addEventListener('resize',sync);
 sync();
})();
