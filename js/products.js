// Catálogo de Drusa.cl, diciembre de 2026. Home conserva dos aromas del catálogo previo.
// Datos del negocio: completa los que tengas. Lo que dejes vacío no se muestra en el sitio.
const SITE = {
 whatsapp: '',   // ejemplo: '56912345678' (código de país + número, sin + ni espacios)
 email: '',      // ejemplo: 'contacto@drusa.cl'
 instagram: '',  // ejemplo: 'https://www.instagram.com/tu_cuenta/'
 facebook: '',
 tiktok: '',
 paymentMethods: [],
 shipping: ''    // ejemplo: 'Enviamos a todo Chile.' (solo si es verdad)
};
const PRODUCTS = [
  {
    "id": "abrazo-de-sol-446ox",
    "name": "Aura Spray · Abrazo de Sol",
    "category": "Aura Spray",
    "image": "assets/fotos/abrazo-de-sol-446ox-1.webp",
    "alt": "Aura Spray · Abrazo de Sol",
    "tagline": "Flores • vainilla • coco",
    "description": "Creada para ofrecerte la sensación de un abrazo lleno de contención y calidez. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Abrazo de Sol",
        "desc": "",
        "available": true,
        "image": "assets/fotos/abrazo-de-sol-446ox-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6000,
        "image": "assets/fotos/abrazo-de-sol-446ox-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/abrazo-de-sol-446ox-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/abrazo-de-sol-446ox/"
  },
  {
    "id": "buen-descanso-14fdj",
    "name": "Aura Spray · Buen Descanso",
    "category": "Aura Spray",
    "image": "assets/fotos/buen-descanso-14fdj-1.webp",
    "alt": "Aura Spray · Buen Descanso",
    "tagline": "Lavanda • Melisa • Manzanilla",
    "description": "Creada para favorecer la relajación y promover un descanso reparador. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Buen Descanso",
        "desc": "",
        "available": true,
        "image": "assets/fotos/buen-descanso-14fdj-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/buen-descanso-14fdj-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/buen-descanso-14fdj-1.webp"
      },
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/buen-descanso-14fdj-2.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/buen-descanso-14fdj/"
  },
  {
    "id": "buenas-relaciones-1heha",
    "name": "Aura Spray · Buenas Relaciones",
    "category": "Aura Spray",
    "image": "assets/fotos/buenas-relaciones-1heha-1.webp",
    "alt": "Aura Spray · Buenas Relaciones",
    "tagline": "Romero • Salvia • Sándalo",
    "description": "Creada para cultivar la armonía, la colaboración y las buenas relaciones. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Buenas Relaciones",
        "desc": "",
        "available": true,
        "image": "assets/fotos/buenas-relaciones-1heha-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/buenas-relaciones-1heha-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/buenas-relaciones-1heha/"
  },
  {
    "id": "calma-y-armonia-1b9k6",
    "name": "Aura Spray · Calma y Armonía",
    "category": "Aura Spray",
    "image": "assets/fotos/calma-y-armonia-1b9k6-1.webp",
    "alt": "Aura Spray · Calma y Armonía",
    "tagline": "Lavanda • Verbena • Lavandín",
    "description": "Creada para aquietar la mente y disminuir la ansiedad. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Calma y Armonía",
        "desc": "",
        "available": true,
        "image": "assets/fotos/calma-y-armonia-1b9k6-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/calma-y-armonia-1b9k6-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/calma-y-armonia-1b9k6-2.webp"
      },
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/calma-y-armonia-1b9k6-3.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/calma-y-armonia-1b9k6/"
  },
  {
    "id": "exito-1vh89",
    "name": "Aura Spray · Éxito",
    "category": "Aura Spray",
    "image": "assets/fotos/exito-1vh89-1.webp",
    "alt": "Aura Spray · Éxito",
    "tagline": "Cedro • Ámbar • Sándalo",
    "description": "Creada para conectar con tu propio potencial de prosperidad, abundancia y éxito. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Éxito",
        "desc": "",
        "available": true,
        "image": "assets/fotos/exito-1vh89-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/exito-1vh89-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/exito-1vh89-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/exito-1vh89/"
  },
  {
    "id": "leveza-7vdg8",
    "name": "Aura Spray · Leveza",
    "category": "Aura Spray",
    "image": "assets/fotos/leveza-7vdg8-1.webp",
    "alt": "Aura Spray · Leveza",
    "tagline": "Orquídea • Naranja • Ámbar",
    "description": "Creada para esos momentos en que todo parece pesar, entregando una sensación de ligereza y sostén. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Leveza",
        "desc": "",
        "available": true,
        "image": "assets/fotos/leveza-7vdg8-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/leveza-7vdg8-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/leveza-7vdg8-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/leveza-7vdg8/"
  },
  {
    "id": "proteccion-1rv7z",
    "name": "Aura Spray · Protección",
    "category": "Aura Spray",
    "image": "assets/fotos/proteccion-1rv7z-1.webp",
    "alt": "Aura Spray · Protección",
    "tagline": "Geranio • Incienso • Cedro",
    "description": "Creada para proteger y elevar tu energía, fortaleciendo y sellando tu campo áurico. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Protección",
        "desc": "",
        "available": true,
        "image": "assets/fotos/proteccion-1rv7z-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/proteccion-1rv7z-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/proteccion-1rv7z-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/proteccion-1rv7z/"
  },
  {
    "id": "stress-off-e1nm1",
    "name": "Aura Spray · Stress Off",
    "category": "Aura Spray",
    "image": "assets/fotos/stress-off-e1nm1-1.webp",
    "alt": "Aura Spray · Stress Off",
    "tagline": "Menta • Romero • Ravintsara",
    "description": "Creada para disipar la niebla mental y reconectarte con el foco y la claridad. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Stress Off",
        "desc": "",
        "available": true,
        "image": "assets/fotos/stress-off-e1nm1-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/stress-off-e1nm1-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/stress-off-e1nm1-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/stress-off-e1nm1/"
  },
  {
    "id": "venus-emlis",
    "name": "Aura Spray · Venus",
    "category": "Aura Spray",
    "image": "assets/fotos/venus-emlis-1.webp",
    "alt": "Aura Spray · Venus",
    "tagline": "Rosa • Ylang Ylang • Naranja • Patchulí",
    "description": "Creada para conectar con tu fuerza, magnetismo y expansión. Sinergia de Flores de Bach, Saint Germain, Elixir de Cristal y Aceites Esenciales.",
    "usage": [
      "Rociar alrededor de ti, en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Venus",
        "desc": "",
        "available": true,
        "image": "assets/fotos/venus-emlis-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "50 ml",
        "price": 6900,
        "image": "assets/fotos/venus-emlis-1.webp"
      },
      {
        "label": "100 ml",
        "price": 10000,
        "image": "assets/fotos/venus-emlis-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/venus-emlis/"
  },
  {
    "id": "a-mar-1mrda",
    "name": "Vela · A Mar",
    "category": "Velas",
    "image": "assets/fotos/a-mar-1mrda-1.webp",
    "alt": "Vela · A Mar",
    "tagline": "",
    "description": "Vela de cera de soya con flores de Bach, en vaso de vidrio y con cristales sobre la superficie. Su llama baja la velocidad de la tarde y llena el espacio de aroma suave.",
    "usage": [
      "Coloca la vela sobre una superficie estable y resistente al calor.",
      "Nunca la dejes encendida sin supervisión."
    ],
    "aromas": [
      {
        "name": "A Mar",
        "desc": "",
        "available": true,
        "image": "assets/fotos/a-mar-1mrda-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/a-mar-1mrda-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/a-mar-1mrda/"
  },
  {
    "id": "abundancia-1990p",
    "name": "Vela · Abundancia",
    "category": "Velas",
    "image": "assets/fotos/abundancia-1990p-1.webp",
    "alt": "Vela · Abundancia",
    "tagline": "",
    "description": "Vela de cera de soya con flores de Bach, en vaso de vidrio y con cristales sobre la superficie. Su llama baja la velocidad de la tarde y llena el espacio de aroma suave.",
    "usage": [
      "Coloca la vela sobre una superficie estable y resistente al calor.",
      "Nunca la dejes encendida sin supervisión."
    ],
    "aromas": [
      {
        "name": "Abundancia",
        "desc": "",
        "available": true,
        "image": "assets/fotos/abundancia-1990p-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/abundancia-1990p-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/abundancia-1990p/"
  },
  {
    "id": "equilibrio-1a3ph",
    "name": "Vela · Equilibrio",
    "category": "Velas",
    "image": "assets/fotos/equilibrio-1a3ph-1.webp",
    "alt": "Vela · Equilibrio",
    "tagline": "",
    "description": "Vela de soya con flores de Bach en vaso de vidrio, decorada con cristales en tonos rosa, violeta y amarillo.",
    "usage": [
      "Coloca la vela sobre una superficie estable y resistente al calor.",
      "Nunca la dejes encendida sin supervisión."
    ],
    "aromas": [
      {
        "name": "Equilibrio",
        "desc": "",
        "available": false,
        "image": "assets/fotos/equilibrio-1a3ph-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/equilibrio-1a3ph-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/equilibrio-1a3ph/"
  },
  {
    "id": "gratitud-1hmoq",
    "name": "Vela · Gratitud",
    "category": "Velas",
    "image": "assets/fotos/gratitud-1hmoq-1.webp",
    "alt": "Vela · Gratitud",
    "tagline": "",
    "description": "Vela de cera de soya con flores de Bach, en vaso de vidrio y con cristales sobre la superficie. Su llama baja la velocidad de la tarde y llena el espacio de aroma suave.",
    "usage": [
      "Coloca la vela sobre una superficie estable y resistente al calor.",
      "Nunca la dejes encendida sin supervisión."
    ],
    "aromas": [
      {
        "name": "Gratitud",
        "desc": "",
        "available": true,
        "image": "assets/fotos/gratitud-1hmoq-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/gratitud-1hmoq-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/gratitud-1hmoq/"
  },
  {
    "id": "plenitud-veaew",
    "name": "Vela · Plenitud",
    "category": "Velas",
    "image": "assets/fotos/plenitud-veaew-1.webp",
    "alt": "Vela · Plenitud",
    "tagline": "",
    "description": "Vela de cera de soya con flores de Bach, en vaso de vidrio y con cristales sobre la superficie. Su llama baja la velocidad de la tarde y llena el espacio de aroma suave.",
    "usage": [
      "Coloca la vela sobre una superficie estable y resistente al calor.",
      "Nunca la dejes encendida sin supervisión."
    ],
    "aromas": [
      {
        "name": "Plenitud",
        "desc": "",
        "available": false,
        "image": "assets/fotos/plenitud-veaew-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/plenitud-veaew-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/plenitud-veaew/"
  },
  {
    "id": "difusor-12ml-q40pr",
    "name": "Difusor 12mL",
    "category": "Difusores",
    "image": "assets/fotos/difusor-12ml-q40pr-1.webp",
    "alt": "Difusor 12mL",
    "tagline": "",
    "description": "Difusor de vidrio de 12 ml para perfumar el auto, el clóset o baños pequeños con una fragancia constante.",
    "usage": [
      "Cuélgalo del cordón, lejos del sol directo.",
      "Mantenlo derecho: el líquido puede manchar plásticos y superficies pintadas.",
      "Mantenlo fuera del alcance de niños y mascotas."
    ],
    "aromas": [
      {
        "name": "Mango",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-1.webp"
      },
      {
        "name": "Bergamota",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-2.webp"
      },
      {
        "name": "Verdes Peonías",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-3.webp"
      },
      {
        "name": "Bosque Fresco",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-4.webp"
      },
      {
        "name": "Naranja Mandarina",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-5.webp"
      },
      {
        "name": "Pomelo Limón",
        "desc": "",
        "available": true,
        "image": "assets/fotos/difusor-12ml-q40pr-6.webp"
      }
    ],
    "sizes": [
      {
        "label": "12 ml",
        "price": 5900,
        "image": "assets/fotos/difusor-12ml-q40pr-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/difusor-12ml-q40pr/"
  },
  {
    "id": "varillas-difosoras-1jebo",
    "name": "Varillas Difusoras",
    "category": "Difusores",
    "image": "assets/fotos/varillas-difosoras-1jebo-1.webp",
    "alt": "Varillas Difusoras",
    "tagline": "",
    "description": "Frasco ámbar con varillas negras que perfuman el espacio de forma continua y silenciosa, sin llama ni enchufe. Ideal para entradas, escritorios y baños.",
    "usage": [
      "Retira el tapón e introduce las varillas.",
      "Dales vuelta cada pocos días para renovar el aroma.",
      "Ponlo en un lugar ventilado, lejos del sol y de superficies delicadas."
    ],
    "aromas": [
      {
        "name": "Bergamota",
        "desc": "",
        "available": true,
        "image": "assets/fotos/varillas-difosoras-1jebo-1.webp"
      },
      {
        "name": "Mango",
        "desc": "",
        "available": true,
        "image": "assets/fotos/varillas-difosoras-1jebo-1.webp"
      },
      {
        "name": "Naranja Mandarina",
        "desc": "",
        "available": true,
        "image": "assets/fotos/varillas-difosoras-1jebo-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 10000,
        "image": "assets/fotos/varillas-difosoras-1jebo-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/varillas-difosoras-1jebo/"
  },
  {
    "id": "abrazo-de-sol-94r2z",
    "name": "Home Spray · Abrazo de Sol",
    "category": "Home Spray",
    "image": "assets/fotos/abrazo-de-sol-94r2z-1.webp",
    "alt": "Home Spray · Abrazo de Sol",
    "tagline": "",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Abrazo de Sol",
        "desc": "",
        "available": true,
        "image": "assets/fotos/abrazo-de-sol-94r2z-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/abrazo-de-sol-94r2z-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/abrazo-de-sol-94r2z/"
  },
  {
    "id": "azahar-1if4d",
    "name": "Home Spray · Azahar",
    "category": "Home Spray",
    "image": "assets/fotos/azahar-1if4d-1.webp",
    "alt": "Home Spray · Azahar",
    "tagline": "Flor de naranjo: floral blanca, fresca y levemente cítrica, con aire de ropa limpia.",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Azahar",
        "desc": "",
        "available": true,
        "image": "assets/fotos/azahar-1if4d-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/azahar-1if4d-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/azahar-1if4d/"
  },
  {
    "id": "cedro-canela-k8fm0",
    "name": "Home Spray · Cedro Canela",
    "category": "Home Spray",
    "image": "assets/fotos/cedro-canela-k8fm0-1.webp",
    "alt": "Home Spray · Cedro Canela",
    "tagline": "Madera seca y especias cálidas: un aroma acogedor para tardes de invierno.",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Cedro Canela",
        "desc": "",
        "available": true,
        "image": "assets/fotos/cedro-canela-k8fm0-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/cedro-canela-k8fm0-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/cedro-canela-k8fm0/"
  },
  {
    "id": "exito-lq7dx",
    "name": "Home Spray · Éxito",
    "category": "Home Spray",
    "image": "assets/fotos/exito-lq7dx-1.webp",
    "alt": "Home Spray · Éxito",
    "tagline": "",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Éxito",
        "desc": "",
        "available": true,
        "image": "assets/fotos/exito-lq7dx-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/exito-lq7dx-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/exito-lq7dx/"
  },
  {
    "id": "leveza-xr2yv",
    "name": "Home Spray · Leveza",
    "category": "Home Spray",
    "image": "assets/fotos/leveza-xr2yv-1.webp",
    "alt": "Home Spray · Leveza",
    "tagline": "",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Leveza",
        "desc": "",
        "available": true,
        "image": "assets/fotos/leveza-xr2yv-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/leveza-xr2yv-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/leveza-xr2yv/"
  },
  {
    "id": "lima-verbena-cdbnc",
    "name": "Home Spray · Lima Verbena",
    "category": "Home Spray",
    "image": "assets/fotos/lima-verbena-cdbnc-1.webp",
    "alt": "Home Spray · Lima Verbena",
    "tagline": "Cítrico verde y vivo: lima fresca con el toque herbal y limonado de la verbena.",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Lima Verbena",
        "desc": "",
        "available": true,
        "image": "assets/fotos/lima-verbena-cdbnc-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/lima-verbena-cdbnc-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/lima-verbena-cdbnc/"
  },
  {
    "id": "sandalo-1b3kj",
    "name": "Home Spray · Sándalo",
    "category": "Home Spray",
    "image": "assets/fotos/sandalo-1b3kj-1.webp",
    "alt": "Home Spray · Sándalo",
    "tagline": "Madera suave, cremosa y envolvente: un fondo cálido y sereno.",
    "description": "Creada para armonizar y promover el bienestar en tus espacios. Sinergia vibracional de Flores de Bach, Esencias Saint Germain, Elixir de Cristal, Aceites Esenciales y aromas seleccionados.",
    "usage": [
      "Permite que la armonía vuelva a habitar tu espacio, rocía en el ambiente o sobre textiles a unos 30 cm de distancia. Prueba primero en una zona oculta en telas delicadas. Evita el contacto con los ojos. Repite las veces que necesites."
    ],
    "aromas": [
      {
        "name": "Sándalo",
        "desc": "",
        "available": true,
        "image": "assets/fotos/sandalo-1b3kj-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000,
        "image": "assets/fotos/sandalo-1b3kj-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/sandalo-1b3kj/"
  },
  {
    "id": "home",
    "name": "Home Spray · Rosas y Romero Sándalo Salvia",
    "category": "Home Spray",
    "image": "assets/home.jpg",
    "alt": "Botella ámbar de Home Spray con gatillo negro",
    "tagline": "Un nuevo aire para tus espacios.",
    "description": "Spray de 250 ml con gatillo, pensado para refrescar el living, el dormitorio o la entrada en segundos. Los aromas se inspiran en maderas, flores, hierbas y cítricos.",
    "usage": [
      "Agita suavemente y rocía al aire a unos 30 cm.",
      "En cortinas o textiles, prueba primero en una zona poco visible.",
      "Evita ojos, mascotas y superficies delicadas."
    ],
    "aromas": [
      {
        "name": "Romero Sándalo Salvia",
        "desc": "Hierbas verdes y frescas sobre un fondo de madera suave: limpio y herbal."
      },
      {
        "name": "Rosas",
        "desc": "Rosa clásica, suave y elegante: floral y delicada para ambientes tranquilos."
      }
    ],
    "sizes": [
      {
        "label": "250 ml",
        "price": 14000
      }
    ]
  },
  {
    "id": "animo-roll-on-rnvt5",
    "name": "ÁNIMO · Roll on 5mL",
    "category": "Complementos",
    "image": "assets/fotos/animo-roll-on-rnvt5-1.webp",
    "alt": "ÁNIMO · Roll on 5mL",
    "tagline": "",
    "description": "Formato roll-on de 5 ml de la línea ÁNIMO.",
    "usage": [],
    "aromas": [
      {
        "name": "ÁNIMO ~ Roll on 5mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/animo-roll-on-rnvt5-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 5900,
        "image": "assets/fotos/animo-roll-on-rnvt5-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/animo-roll-on-rnvt5/"
  },
  {
    "id": "bano-ritual-1rmq7",
    "name": "Baño Ritual",
    "category": "Complementos",
    "image": "assets/fotos/bano-ritual-1rmq7-1.webp",
    "alt": "Baño Ritual",
    "tagline": "",
    "description": "Mezcla de sales, hierbas y pétalos con flores de Bach, esencias Saint Germain y elixir de cristal para el baño.",
    "usage": [],
    "aromas": [
      {
        "name": "Baño Ritual",
        "desc": "",
        "available": true,
        "image": "assets/fotos/bano-ritual-1rmq7-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 6000,
        "image": "assets/fotos/bano-ritual-1rmq7-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/bano-ritual-1rmq7/"
  },
  {
    "id": "buen-descanso-roll-on-5lx5j",
    "name": "Buen Descanso · Roll on 10mL",
    "category": "Complementos",
    "image": "assets/fotos/buen-descanso-roll-on-5lx5j-1.webp",
    "alt": "Buen Descanso · Roll on 10mL",
    "tagline": "",
    "description": "Formato roll-on de 10 ml de la línea Buen Descanso.",
    "usage": [],
    "aromas": [
      {
        "name": "Buen Descanso ~ Roll on 10mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/buen-descanso-roll-on-5lx5j-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 7900,
        "image": "assets/fotos/buen-descanso-roll-on-5lx5j-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/buen-descanso-roll-on-5lx5j/"
  },
  {
    "id": "destello-de-sol-arbol-de-la-vida-1nkbs",
    "name": "Destello de Sol Árbol de la Vida",
    "category": "Complementos",
    "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-2.webp",
    "alt": "Destello de Sol Árbol de la Vida",
    "tagline": "Armonía solar",
    "description": "Los prismas de cristal proyectan pequeños destellos de colores al recibir la luz. Cada pieza se elabora a mano y puede variar en forma y color.",
    "usage": [],
    "aromas": [
      {
        "name": "Amatista",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-2.webp"
      },
      {
        "name": "Lapislázuli",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-3.webp"
      },
      {
        "name": "Citrino",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-4.webp"
      },
      {
        "name": "Turquesa",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-5.webp"
      },
      {
        "name": "Jade",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 8900,
        "image": "assets/fotos/destello-de-sol-arbol-de-la-vida-1nkbs-2.webp"
      }
    ],
    "kind": "Cristal",
    "source": "https://www.drusa.cl/productos/destello-de-sol-arbol-de-la-vida-1nkbs/"
  },
  {
    "id": "destello-de-sol-circulo-myp8b",
    "name": "Destello de Sol Círculo",
    "category": "Complementos",
    "image": "assets/fotos/destello-de-sol-circulo-myp8b-2.webp",
    "alt": "Destello de Sol Círculo",
    "tagline": "Armonía solar",
    "description": "Los prismas de cristal proyectan pequeños destellos de colores al recibir la luz. Cada pieza se elabora a mano y puede variar en forma y color.",
    "usage": [],
    "aromas": [
      {
        "name": "Amatista",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-circulo-myp8b-2.webp"
      },
      {
        "name": "Citrino",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-circulo-myp8b-4.webp"
      },
      {
        "name": "Lapislázuli",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-circulo-myp8b-1.webp"
      },
      {
        "name": "Turquesa",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-circulo-myp8b-3.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 6000,
        "image": "assets/fotos/destello-de-sol-circulo-myp8b-2.webp"
      }
    ],
    "kind": "Cristal",
    "source": "https://www.drusa.cl/productos/destello-de-sol-circulo-myp8b/"
  },
  {
    "id": "destello-de-sol-luna-1vr32",
    "name": "Destello de Sol Luna",
    "category": "Complementos",
    "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp",
    "alt": "Destello de Sol Luna",
    "tagline": "Armonía solar",
    "description": "Los prismas de cristal proyectan pequeños destellos de colores al recibir la luz. Cada pieza se elabora a mano y puede variar en forma y color.",
    "usage": [],
    "aromas": [
      {
        "name": "Amatista",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      },
      {
        "name": "Citrino",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      },
      {
        "name": "Cuarzo rosa",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      },
      {
        "name": "Lapislázuli",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      },
      {
        "name": "Turquesa",
        "desc": "",
        "available": true,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 12900,
        "image": "assets/fotos/destello-de-sol-luna-1vr32-1.webp"
      }
    ],
    "kind": "Cristal",
    "source": "https://www.drusa.cl/productos/destello-de-sol-luna-1vr32/"
  },
  {
    "id": "paz-roll-on-1h40y",
    "name": "PAZ · Roll on 5mL",
    "category": "Complementos",
    "image": "assets/fotos/paz-roll-on-1h40y-1.webp",
    "alt": "PAZ · Roll on 5mL",
    "tagline": "",
    "description": "Formato roll-on de 5 ml de la línea PAZ.",
    "usage": [],
    "aromas": [
      {
        "name": "PAZ ~ Roll on 5mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/paz-roll-on-1h40y-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 5900,
        "image": "assets/fotos/paz-roll-on-1h40y-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/paz-roll-on-1h40y/"
  },
  {
    "id": "pet-spray-105ed",
    "name": "Pet Spray · Calma",
    "category": "Complementos",
    "image": "assets/fotos/pet-spray-105ed-1.webp",
    "alt": "Pet Spray · Calma",
    "tagline": "",
    "description": "Spray para mascotas de la línea Calma.",
    "usage": [],
    "aromas": [
      {
        "name": "Calma",
        "desc": "",
        "available": true,
        "image": "assets/fotos/pet-spray-105ed-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 6000,
        "image": "assets/fotos/pet-spray-105ed-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/pet-spray-105ed/"
  },
  {
    "id": "pet-spray-3q1wa",
    "name": "Pet Spray · Adaptación",
    "category": "Complementos",
    "image": "assets/fotos/pet-spray-3q1wa-1.webp",
    "alt": "Pet Spray · Adaptación",
    "tagline": "",
    "description": "Spray para mascotas de la línea Adaptación.",
    "usage": [],
    "aromas": [
      {
        "name": "Adaptación",
        "desc": "",
        "available": true,
        "image": "assets/fotos/pet-spray-3q1wa-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 6000,
        "image": "assets/fotos/pet-spray-3q1wa-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/pet-spray-3q1wa/"
  },
  {
    "id": "restaura-aceite-para-masajes-1f4lc",
    "name": "RESTAURA · Aceite para Masajes",
    "category": "Complementos",
    "image": "assets/fotos/restaura-aceite-para-masajes-1f4lc-1.webp",
    "alt": "RESTAURA · Aceite para Masajes",
    "tagline": "",
    "description": "Aceite de la línea Restaura para masajes.",
    "usage": [],
    "aromas": [
      {
        "name": "RESTAURA ~ Aceite para Masajes",
        "desc": "",
        "available": true,
        "image": "assets/fotos/restaura-aceite-para-masajes-1f4lc-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 7900,
        "image": "assets/fotos/restaura-aceite-para-masajes-1f4lc-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/restaura-aceite-para-masajes-1f4lc/"
  },
  {
    "id": "roll-on-1tte1",
    "name": "Calma y Armonía · Roll On 10mL",
    "category": "Complementos",
    "image": "assets/fotos/roll-on-1tte1-1.webp",
    "alt": "Calma y Armonía · Roll On 10mL",
    "tagline": "",
    "description": "Formato roll-on de 10 ml de la línea Calma y Armonía.",
    "usage": [],
    "aromas": [
      {
        "name": "Calma y Armonía ~ Roll On 10mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/roll-on-1tte1-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 7900,
        "image": "assets/fotos/roll-on-1tte1-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/roll-on-1tte1/"
  },
  {
    "id": "roll-on-rescate-1bn6j",
    "name": "SOS · Roll On 5mL",
    "category": "Complementos",
    "image": "assets/fotos/roll-on-rescate-1bn6j-1.webp",
    "alt": "SOS · Roll On 5mL",
    "tagline": "",
    "description": "Formato roll-on de 5 ml de la línea SOS.",
    "usage": [],
    "aromas": [
      {
        "name": "SOS ~ Roll On 5mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/roll-on-rescate-1bn6j-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 5900,
        "image": "assets/fotos/roll-on-rescate-1bn6j-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/roll-on-rescate-1bn6j/"
  },
  {
    "id": "stress-off-roll-on-ch4c8",
    "name": "Stress Off · Roll on 10mL",
    "category": "Complementos",
    "image": "assets/fotos/stress-off-roll-on-ch4c8-1.webp",
    "alt": "Stress Off · Roll on 10mL",
    "tagline": "",
    "description": "Formato roll-on de 10 ml de la línea Stress Off.",
    "usage": [],
    "aromas": [
      {
        "name": "Stress Off ~ Roll on 10mL",
        "desc": "",
        "available": true,
        "image": "assets/fotos/stress-off-roll-on-ch4c8-1.webp"
      }
    ],
    "sizes": [
      {
        "label": "Unidad",
        "price": 7900,
        "image": "assets/fotos/stress-off-roll-on-ch4c8-1.webp"
      }
    ],
    "kind": "Aroma",
    "source": "https://www.drusa.cl/productos/stress-off-roll-on-ch4c8/"
  }
];
// Cambios hechos desde admin.html (se guardan en este navegador). Con backend real, esto vendría de la API.
try {
 const o = JSON.parse(localStorage.getItem('drusa-catalog-v2') || 'null');
 if (Array.isArray(o) && o.length && o.every(p => p && p.id && p.name && Array.isArray(p.aromas) && p.aromas.length && Array.isArray(p.sizes) && p.sizes.length)) PRODUCTS.splice(0, PRODUCTS.length, ...o);
} catch { /* se usa el catálogo base */ }
