// Catálogo transcrito del PDF. Confirmar precios, moneda y stock con la clienta.
// Los IDs de producto deben mantenerse estables al conectar la API.
// Las descripciones de cada aroma son propuestas editoriales: ver README ("Por confirmar").
// Datos del negocio: completa los que tengas. Lo que dejes vacío no se muestra en el sitio.
const SITE = {
 whatsapp: '',   // ejemplo: '56912345678' (código de país + número, sin + ni espacios)
 email: '',      // ejemplo: 'contacto@drusa.cl'
 instagram: '',  // ejemplo: 'https://www.instagram.com/tu_cuenta/'
 facebook: '',
 shipping: ''    // ejemplo: 'Enviamos a todo Chile.' (solo si es verdad)
};
const PRODUCTS = [
 {
  id:'aura', name:'Aura Spray', category:'Aura Spray', image:'assets/aura.jpg', alt:'Botella ámbar de Aura Spray, aroma Calma y Armonía',
  tagline:'Un aroma para acompañar tu pausa.',
  description:'Spray de ambiente en botella ámbar con atomizador dorado. Cada aroma nace de un momento del día: bajar el ritmo, soltar la tensión, empezar con foco. Una pulsación y el espacio cambia.',
  usage:['Agita suavemente antes de usar.','Rocía al aire a unos 30 cm de ti, lejos de ojos, mascotas y superficies delicadas.','Guárdalo lejos del calor y de la luz directa.'],
  aromas:[
   {name:'Buen Descanso',desc:'Para el final del día: apaga pantallas, baja la luz y entra en calma antes de dormir.'},
   {name:'Calma y Armonía',desc:'Para pausar en medio del ritmo diario y volver a un ambiente sereno y equilibrado.'},
   {name:'Venus',desc:'Inspirado en la diosa del amor y la belleza: para sentirte a gusto contigo y con quienes comparten tu espacio.'},
   {name:'Stress Off',desc:'Pensado para los días cargados: un aroma que invita a soltar y crear una sensación de pausa.'},
   {name:'Leveza',desc:'Soltar peso: un aroma ligero para espacios que necesitan aire y claridad.'},
   {name:'Abrazo de Sol',desc:'La calidez de un día de sol: un aroma acogedor para cuando quieres sentirte contenida.'},
   {name:'Éxito',desc:'Para empezar con foco y buena energía: tus mañanas, tu escritorio o un día importante.'}
  ],
  sizes:[{label:'100 ml',price:9900},{label:'250 ml',price:14000}]
 },
 {
  id:'vela', name:'Velas de Soya', category:'Velas', image:'assets/vela.jpg', alt:'Vela de soya Plenitud con cristales sobre la cera',
  tagline:'Luz cálida para tus pequeños rituales.',
  description:'Vela de cera de soya con flores de Bach, en vaso de vidrio y con cristales sobre la superficie. Su llama baja la velocidad de la tarde y llena el espacio de aroma suave.',
  usage:['Primera vez: déjala encendida hasta que toda la superficie se derrita (2 a 3 horas). Así no se forma un túnel.','Retira los cristales antes de encenderla y vuelve a ponerlos cuando la cera esté fría.','Antes de cada uso, recorta la mecha a unos 5 mm.','No la dejes encendida más de 4 horas seguidas ni sin supervisión.','Aléjala de corrientes de aire, niños, mascotas y materiales inflamables.','Deja de usarla cuando queden unos 5 mm de cera.'],
  aromas:[
   {name:'Gratitud',desc:'Para cerrar el día agradeciendo lo vivido, aunque haya sido sencillo.'},
   {name:'Plenitud',desc:'«Florezco en expansión», dice su etiqueta: para sentir que ya tienes lo que necesitas.'},
   {name:'A MAR',desc:'Para dejarte llevar y volver a lo esencial.'}
  ],
  sizes:[{label:'Unidad',price:10900}]
 },
 {
  id:'difusor', name:'Difusor 12 ml', category:'Difusores', image:'assets/difusor.jpg', alt:'Difusor de 12 ml con tapa de madera, cordón y cristales',
  tagline:'Lleva tu aroma favorito contigo.',
  description:'Frasco redondo de vidrio con tapa de madera, cordón y cristales de colores. Pequeño y fácil de colgar: un aroma discreto para el auto, el clóset o el rincón que elijas.',
  usage:['Cuélgalo del cordón, lejos del sol directo.','Mantenlo derecho: el líquido puede manchar plásticos y superficies pintadas.','Mantenlo fuera del alcance de niños y mascotas.'],
  aromas:[
   {name:'Mango',desc:'Dulce, jugoso y tropical: un aroma alegre que se nota desde el primer momento.'},
   {name:'Mandarina',desc:'Cítrica y luminosa, con un dulzor suave que despierta el ambiente.'},
   {name:'Bergamota',desc:'Cítrica fina, algo floral y levemente amarga. Es el aroma clásico del té Earl Grey.'},
   {name:'Bosque Fresco',desc:'Notas verdes y de madera, como caminar entre árboles después de la lluvia.'},
   {name:'Verdes Peonías',desc:'Peonía fresca y verde: un floral suave y limpio, con aire de tallos recién cortados.'},
   {name:'Pomelo Limón',desc:'Cítrico y chispeante: la acidez del pomelo con el brillo del limón.'}
  ],
  sizes:[{label:'12 ml',price:5000}]
 },
 {
  id:'varillas', name:'Buena Vibra', category:'Difusores', image:'assets/varillas.jpg', alt:'Difusor de varillas Buena Vibra en frasco ámbar',
  tagline:'Varillas difusoras para tu espacio.',
  description:'Frasco ámbar con varillas negras que perfuman el espacio de forma continua y silenciosa, sin llama ni enchufe. Ideal para entradas, escritorios y baños.',
  usage:['Retira el tapón e introduce las varillas.','Dales vuelta cada pocos días para renovar el aroma.','Ponlo en un lugar ventilado, lejos del sol y de superficies delicadas.'],
  aromas:[
   {name:'Mango',desc:'Tropical y dulce: un aire cálido y alegre para la casa.'},
   {name:'Mandarina',desc:'Cítrica y suave, con un dulzor que se siente limpio y luminoso.'},
   {name:'Bergamota',desc:'Cítrica y elegante, con un fondo floral ligeramente amargo.'}
  ],
  sizes:[{label:'Unidad',price:10900}]
 },
 {
  id:'home', name:'Home Spray', category:'Home Spray', image:'assets/home.jpg', alt:'Botella ámbar de Home Spray con gatillo negro',
  tagline:'Un nuevo aire para tus espacios.',
  description:'Spray de 250 ml con gatillo, pensado para refrescar el living, el dormitorio o la entrada en segundos. Los aromas se inspiran en maderas, flores, hierbas y cítricos.',
  usage:['Agita suavemente y rocía al aire a unos 30 cm.','En cortinas o textiles, prueba primero en una zona poco visible.','Evita ojos, mascotas y superficies delicadas.'],
  aromas:[
   {name:'Sándalo',desc:'Madera suave, cremosa y envolvente: un fondo cálido y sereno.'},
   {name:'Azahar',desc:'Flor de naranjo: floral blanca, fresca y levemente cítrica, con aire de ropa limpia.'},
   {name:'Cedro Canela',desc:'Madera seca y especias cálidas: un aroma acogedor para tardes de invierno.'},
   {name:'Romero Sándalo Salvia',desc:'Hierbas verdes y frescas sobre un fondo de madera suave: limpio y herbal.'},
   {name:'Lima Verbena',desc:'Cítrico verde y vivo: lima fresca con el toque herbal y limonado de la verbena.'},
   {name:'Rosas',desc:'Rosa clásica, suave y elegante: floral y delicada para ambientes tranquilos.'}
  ],
  sizes:[{label:'250 ml',price:14000}]
 }
];

// Cambios hechos desde admin.html (se guardan en este navegador). Con backend real, esto vendría de la API.
try {
 const o = JSON.parse(localStorage.getItem('drusa-catalog-v1') || 'null');
 if (Array.isArray(o) && o.length && o.every(p => p && p.id && p.name && Array.isArray(p.aromas) && p.aromas.length && Array.isArray(p.sizes) && p.sizes.length)) PRODUCTS.splice(0, PRODUCTS.length, ...o);
} catch { /* se usa el catálogo base */ }
