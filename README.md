# Drusa · tienda (base de frontend)

HTML, CSS y JavaScript puros: no requiere Node ni compilación. Abre `index.html` en el navegador (o la carpeta en VS Code). Las tipografías (Playfair Display y DM Sans) se cargan desde Google Fonts; sin internet se usan Georgia y la fuente del sistema.

## Archivos
- `index.html`: inicio, vista previa en carrusel, esencia y bolsa.
- `tienda.html`: catálogo completo con filtros, búsqueda y bolsa.
- `cuenta.html`: registro e inicio de sesión de clientes en modo demostración.
- `styles.css`: paleta violeta, lavanda y gris; diseños adaptables a celular.
- `js/products.js`: productos, descripciones, modo de uso, aromas (cada uno con su descripción), formatos y precios.
- `js/app.js`: carrusel de inicio, filtros, búsqueda, selección de aroma y formato, bolsa y almacenamiento local.
- `js/account.js`: registro, inicio y cierre de sesión de demostración.
- `assets/`: fotos del PDF.

## Qué cambió
- Marca corregida a **Drusa** (las etiquetas dicen DRÛSA; antes decía "Prōsa").
- Cada producto tiene descripción, frase corta y "Cómo usarlo".
- Cada aroma tiene su propia descripción, que cambia al elegirlo.
- La búsqueda también encuentra por sensación: "cítrico", "madera", "flores", "dormir".
- Subtítulo del hero con buen contraste, botón principal más visible, degradado bajo la foto, tamaño mínimo de texto 14 px.
- Contador de la bolsa oculto cuando está en 0. Sin enlace "Administración".
- Filas alternadas (foto/texto) como en el catálogo PDF, en vez de tarjetas idénticas.

## Qué investigué
- Cuidado de velas de soya (coincide en varias fuentes): primera quema hasta derretir toda la superficie (2 a 3 horas), recortar la mecha a ~5 mm, no más de 4 horas seguidas, sin corrientes de aire, dejar de usar con ~5 mm de cera.
- Precios en Chile: velas de soya en grandes tiendas rondan $9.000 a $15.000, así que $10.900 está en rango. Home sprays de 250 ml también se venden en el mercado, por lo que conviene que Drusa se distinga por sus aromas y su historia, no por el precio.
- No encontré información pública de la marca Drusa en la búsqueda; todo el texto parte del PDF y de las fotos.

## Por confirmar con la clienta (importante)
1. **Notas reales de cada aroma.** El PDF solo da nombres. Para aromas con nombre de ingrediente (Home Spray, difusores, varillas) describí el carácter típico del ingrediente. Para los de intención (Aura Spray, velas) escribí textos evocadores, sin afirmar ingredientes. Reemplazar por la fórmula real.
2. **"A MAR":** ¿es "Amar" o "A Mar"? La descripción es neutra a propósito.
3. **Foto del Home Spray** muestra el aroma "Leveza", que en el PDF figura en Aura Spray, no en Home Spray. **Foto del difusor** dice "Protección", que no está en su lista de aromas. ¿Faltan aromas o son fotos de referencia?
4. **Cristales de la vela y del difusor:** tipo de piedra y si se retiran antes de encender (escribí que sí, por seguridad).
5. **Modo de uso del difusor y las varillas:** es genérico; confirmar con el envase.
6. **Seguridad de uso:** si el Aura Spray se puede usar sobre telas o piel, y duración de las velas en horas.
7. **Flores de Bach:** la etiqueta lo dice, pero no escribí ningún beneficio de salud. Mejor no prometer efectos terapéuticos.
8. Moneda y vigencia de precios, despacho, retiro, cambios, contacto. Para vender en Chile, revisar con un profesional las reglas de comercio electrónico (precios con IVA incluido, derecho de retracto, información de contacto).

## Pendiente para producción
Pagos, pedidos, stock real, despacho y panel administrativo (que debe vivir en una ruta protegida, no en el menú público). Acordar un `variantId` estable por producto, aroma y formato antes de conectar la API.

## Revisión manual
- Aura Spray: cambiar de 100 ml a 250 ml cambia el precio.
- Elegir otro aroma cambia la descripción.
- Agregar la misma variante dos veces suma cantidad; otro aroma crea otra línea.
- Buscar "sandalo" muestra Home Spray; buscar "citrico" muestra difusores y varillas.
- Recargar conserva la bolsa. Tab y Escape funcionan en la bolsa.
- Revisar a 375 px y 1440 px.

---
## Rediseño y administración (versión 2)
- **Paleta:** verde pastel a crema (#EEF1DE, #E4EAD4, #DBE3CC, #D0D9C1) con verde profundo `#4D6A43` para botones y texto.
- **Estructura:** header fijo con logo y menú, hero con fondo degradado y foto, sección "Cómo elegir" con pasos numerados, tarjetas con borde, pie con enlaces.
- **Administración:** `admin.html` (enlace discreto en el pie de la tienda). Código de acceso de demostración: `drusa2026` (se cambia en `js/admin.js`, constante `ADMIN_CODE`).
  - **Resumen:** pedidos, pendientes, ventas y aromas agotados.
  - **Productos:** mostrar u ocultar, editar precios, marcar aromas agotados, editar descripciones, agregar o quitar aromas. Exportar catálogo (JSON) y restablecer.
  - **Pedidos:** lista con estado (Pendiente, Confirmado, Entregado, Cancelado) y eliminar.
- **Tienda:** el cliente deja nombre y contacto y envía el pedido; los aromas agotados aparecen tachados y no se pueden agregar.

### Límites importantes
- **Sin servidor no hay seguridad real.** El código de acceso es solo una puerta de demostración. Todo (catálogo editado y pedidos) se guarda en el navegador de quien lo usa: el panel solo ve los pedidos hechos en ese mismo navegador. Para uso real se necesita backend con autenticación, base de datos y control de stock.
- **Cuentas de cliente:** `cuenta.html` permite registrarse y entrar en el mismo navegador. La contraseña se guarda como hash con salt, pero esto no reemplaza autenticación del servidor; no uses contraseñas reales ni reutilizadas.
- Los datos de clientes (nombre y contacto) son datos personales: antes de recibirlos de verdad, definir política de privacidad y dónde se guardan.
- El texto del paso 4 ("Confirmamos disponibilidad y despacho contigo") asume ese proceso: confirmar con la clienta.

---
## Versión 3: ideas tomadas de raizaaromas.cl
Solo se tomó la estructura (no textos, fotos ni marca): categorías visuales redondas que filtran la colección, botón flotante de WhatsApp, franja de envío y pie con contacto y políticas.
- **Datos del negocio:** completa el objeto `SITE` al inicio de `js/products.js` (WhatsApp, correo, Instagram, Facebook y texto de envío). Lo que dejes vacío no aparece. No escribas "envío a todo Chile" si no es cierto.
- **Políticas:** `politicas.html` es un borrador con lo que debe decir cada sección (términos, devoluciones, privacidad). Hay que completarlo y revisarlo con un profesional.
- **No incluido a propósito:** testimonios (deben ser de clientes reales y autorizados), suscripción por correo (requiere backend y política de privacidad) y packs por momento (decisión comercial de Drusa).
