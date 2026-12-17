# Backend Drusa

API REST para la tienda: catálogo con variantes, pedidos con validación de precio y stock, y administración (pedidos, precios, stock). Usa **PostgreSQL (Supabase)** y también sirve el frontend, así que todo corre en un solo puerto.

Requiere Node.js 20.18 o superior (`node -v` muestra tu versión). Única dependencia: `pg` (driver de PostgreSQL).

## Puesta en marcha (CMD de Windows)

Todos los comandos se ejecutan dentro de la carpeta `backend/`.

**1. Instalar dependencias**
```cmd
npm install
```
Descarga `pg` en `node_modules/` (lo lee de `package.json`).

**2. Configurar la conexión**
```cmd
copy .env.example .env
```
Copia la plantilla a `.env` (git lo ignora, porque tendrá claves). Ábrelo y completa al menos:
- `DATABASE_URL`: en Supabase, *Project Settings → Database → Connection string → URI*, con tu contraseña de la base.
- `AUTH_SECRET`: genera uno con `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` (`node -e` ejecuta el código JavaScript entre comillas e imprime el resultado).

**3. Crear/actualizar las tablas**
```cmd
npm run migrate
```
Ejecuta `schema.sql` en tu base. Es **seguro repetirlo**: no borra datos, solo agrega lo que falte (ver "Qué cambia en tu base" más abajo). Alternativa: pegar el contenido de `schema.sql` en el *SQL Editor* de Supabase.

**4. Crear el administrador**
```cmd
npm run create-admin
```
Pregunta el correo y la contraseña (mínimo 10 caracteres; se guarda solo su hash scrypt). Repetirlo con el mismo correo cambia la contraseña.

**5. Iniciar**
```cmd
npm start
```
Arranca el servidor (`node server.js` leyendo `.env`). Si la tabla de variantes está vacía, carga el catálogo desde `js/products.js` (5 productos, 32 variantes). Abre http://localhost:3000.

Otros comandos:
```cmd
npm run dev      # igual que start, pero se reinicia solo al guardar cambios (--watch)
npm run seed     # vuelve a leer products.js y agrega lo que falte; no pisa precios ni stock existentes
npm test         # pruebas automáticas (necesitan una base de PRUEBA, ver abajo)
```

## Pruebas

Las pruebas son de integración y escriben en la base. **No las apuntes a producción.** Crea un proyecto/base de prueba (o usa PostgreSQL local) y ejecuta:
```cmd
set TEST_DATABASE_URL=postgresql://usuario:clave@localhost:5432/drusa_test
npm test
```
`set` define una variable solo para esa ventana de CMD. Cada ejecución crea un *schema* temporal con nombre aleatorio y lo elimina al terminar; sin `TEST_DATABASE_URL` las pruebas se omiten.

## Qué cambia en tu base

`schema.sql` parte de `docs/esquema_bd.sql` y, si las tablas ya existen, las conserva y les agrega:

- **Tabla nueva `Variante`**: cada combinación producto + aroma + formato con id estable, precio y stock (lo que pide `docs/DEVELOPMENT.md`). `Producto` deja de usar `precio`, `stock_actual` y `stock_critico`; esas columnas no se borran (si existen, `precio` pasa a admitir NULL).
- `Producto.slug` (id público: `aura`, `vela`…) y `Producto.activo`. Los productos antiguos sin `slug` no se muestran en la tienda; el servidor avisa si existen.
- `Detalle_Pedido`: columnas `id_variante`, `nombre_producto`, `aroma`, `formato` (copia del producto comprado). La columna `id_producto` antigua queda sin uso.
- `Pedido.fecha` pasa a `TIMESTAMPTZ`, asumiendo que los valores existentes estaban en UTC (la zona de Supabase). Si tu base usa otra zona, revisa esas fechas.
- **Tabla nueva `Usuario`**: cuentas de clientes (`nombre`, `correo` único, `contrasena_hash` con scrypt). No toca ninguna tabla existente.
- **Row Level Security activado** en las 6 tablas, sin políticas: la API pública de Supabase (clave `anon`) no puede leerlas ni modificarlas; solo este backend, que se conecta como `postgres`. Si algo más usaba esas tablas por la API de Supabase, dejará de verlas.

## Endpoints

Todas las respuestas son JSON. Los errores tienen la forma `{ "error": { "code", "message", "details?" } }`.

### Públicos
| Método | Ruta | Descripción |
| :-- | :-- | :-- |
| GET | `/api/health` | Estado del servicio |
| GET | `/api/products?category=Velas` | Productos con variantes `{id, aroma, size, priceCLP, stock, inStock, imageUrl}` |
| GET | `/api/shipping-rules` | Tarifa de despacho vigente |
| POST | `/api/orders` | Crea un pedido (ver abajo) |

`POST /api/orders`:
```json
{
  "items": [{ "variantId": 1, "quantity": 2 }],
  "customer": { "name": "Ana Pérez", "email": "ana@correo.cl" },
  "shippingAddress": { "address": "Av. Siempre Viva 123", "commune": "Quilicura", "region": "Metropolitana" }
}
```
El servidor ignora cualquier precio enviado por el cliente: toma el precio de la base, verifica y descuenta el stock en una transacción y calcula el despacho. Responde `201` con `orderId`, `subtotalCLP`, `shippingCLP`, `totalCLP`, `paymentStatus: "Pendiente"`. Si no hay stock: `409 STOCK_CONFLICT` con el detalle por variante y no se descuenta nada.

### Cuentas de clientes
Cada respuesta correcta de registro o ingreso entrega `{ "token", "expiresAt", "user": { "id", "name", "email" } }` (el token dura 7 días). Se envía como `Authorization: Bearer <token>`. Los tokens de clientes y de administración se firman con claves distintas: uno nunca sirve en las rutas del otro.

| Método | Ruta | Descripción |
| :-- | :-- | :-- |
| POST | `/api/users/register` | `{ "name", "email", "password" }` (contraseña de 10 a 200 caracteres). `201`; `409 EMAIL_IN_USE` si el correo ya existe |
| POST | `/api/users/login` | `{ "email", "password" }`. `401 INVALID_CREDENTIALS` si no coinciden |
| GET | `/api/users/me` | Datos de la sesión actual (requiere token de cliente) |

El registro y el ingreso comparten el límite de intentos del login de administración (10 por 15 minutos por IP).

### Administración
Primero `POST /api/admin/login` con `{ "email", "password" }` → `{ "token" }` (válido 8 horas). Luego enviar `Authorization: Bearer <token>`.

| Método | Ruta | Descripción |
| :-- | :-- | :-- |
| GET | `/api/admin/orders?status=&payment=&limit=&offset=` | Lista de pedidos |
| GET | `/api/admin/orders/:id` | Pedido con sus líneas |
| PATCH | `/api/admin/orders/:id` | `{ "estadoPago"?, "estadoPedido"? }`. Cancelar devuelve el stock; un pedido cancelado ya no se modifica |
| GET | `/api/admin/products` | Catálogo completo con stock y alerta `lowStock` |
| GET | `/api/admin/low-stock` | Variantes en o bajo su stock crítico |
| PATCH | `/api/admin/variants/:id` | `{ "priceCLP"?, "stock"?, "criticalStock"?, "active"? }` |

Estados de pago: `Pendiente, Pagado, Fallido, Reembolsado`. Estados de pedido: `Recibido, Preparando, Despachado, Entregado, Cancelado`.

## Decisiones y supuestos a confirmar

- **Stock inicial:** el catálogo no trae stock; se carga `SEED_STOCK=10` por variante. Se ajusta con `PATCH /api/admin/variants/:id`.
- **Despacho:** `SHIPPING_FLAT_CLP=3990` y `FREE_SHIPPING_OVER_CLP=0` (desactivado) son valores de ejemplo; hay que confirmarlos con Drusa. No hay reglas por comuna.
- **Stock y pagos:** el stock se descuenta al crear el pedido (queda reservado). Si el pago falla o no llega, hay que pasar el pedido a `Cancelado` para devolverlo; todavía no hay expiración automática.
- **Concurrencia:** el descuento de stock es un `UPDATE` condicional dentro de una transacción y los pedidos bloquean variantes en orden de id, por lo que no hay sobreventa ni interbloqueos (cubierto por pruebas).
- **Seguridad incluida:** precios y totales calculados en servidor, consultas parametrizadas, hash scrypt, tokens firmados con HMAC, límite de intentos de login y de pedidos por IP, límite de tamaño del cuerpo, CORS cerrado por defecto y archivos estáticos restringidos a las páginas HTML, `styles.css`, `js/` y `assets/`. Para producción: HTTPS, `AUTH_SECRET` propio y `TRUST_PROXY=1` si hay proxy. El límite por IP vive en memoria: vale para una sola instancia.

## Pendiente (no implementado)

- **Pago con Webpay / Transbank:** requiere credenciales y el SDK; el pedido queda con pago `Pendiente` y hoy solo el administrador puede marcarlo como `Pagado`. El punto de integración es crear la transacción tras `POST /api/orders` y confirmarla en un endpoint de retorno verificado con Transbank.
- Correos de confirmación, panel web de administración, alta de productos nuevos por API y conexión del frontend (`app.js` todavía usa `products.js` y no envía pedidos).
