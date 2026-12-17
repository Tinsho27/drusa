# DRUSA – Plataforma de comercio electrónico

DRUSA es una tienda web de productos aromáticos. Permite explorar velas, difusores y sprays, comparar formatos y precios en pesos chilenos (CLP) y preparar un pedido. El proyecto también incluye cuentas de clientes y un panel de administración.

**Estado del proyecto.** Las cuentas y la consulta de pedidos administrativos utilizan una API. El envío de pedidos desde la tienda todavía funciona de forma local. Por eso, un pedido creado en la bolsa no aparece en el panel de administración ni genera un cobro.

## Objetivos

El objetivo general es digitalizar la venta de productos aromáticos de DRUSA y facilitar la gestión de su catálogo y sus pedidos.

Los objetivos específicos son los siguientes.

- Facilitar la búsqueda de productos por nombre, categoría y aroma.
- Permitir que el cliente elija un aroma y un formato, consulte el precio y revise el subtotal antes de enviar su pedido.
- Gestionar el registro y el acceso de clientes mediante el servidor.
- Permitir al administrador consultar pedidos y actualizar su estado.

## Arquitectura y tecnologías

El servidor Node.js entrega las páginas de la tienda y expone una API REST bajo `/api`. El frontend utiliza HTML, CSS y JavaScript sin una etapa de compilación. El backend se conecta a PostgreSQL mediante el controlador `pg` y admite una base alojada en Supabase.

| Módulo | Funciones | Origen y almacenamiento de datos |
| --- | --- | --- |
| Inicio y tienda | Carrusel, categorías, búsqueda y selección de variantes | Catálogo de `js/products.js` con cambios locales del navegador |
| Bolsa | Agrupación por producto, aroma y formato, cantidades y subtotal | `localStorage` |
| Cuentas de clientes | Registro, inicio de sesión, consulta del perfil y cierre de sesión | API de usuarios y sesión en el navegador |
| Administración | Acceso de administradores, consulta de pedidos y cambio de estado | API de administración y PostgreSQL |
| Edición del catálogo | Cambios de precios, descripciones y disponibilidad de aromas | Almacenamiento local del navegador |
| Pago | Vista previa del paso de pago | Integración con Webpay pendiente |

## Estructura del repositorio

| Ruta | Responsabilidad |
| --- | --- |
| [index.html](index.html) y [tienda.html](tienda.html) | Inicio y catálogo interactivo |
| [cuenta.html](cuenta.html) y [admin.html](admin.html) | Acceso de clientes y administración |
| [politicas.html](politicas.html) | Borrador de políticas comerciales y de privacidad |
| [styles.css](styles.css) y [assets/](assets/) | Estilos adaptables e imágenes |
| [js/products.js](js/products.js) y [js/app.js](js/app.js) | Datos iniciales, filtros, variantes, bolsa y pedidos locales |
| [js/account.js](js/account.js) y [js/admin.js](js/admin.js) | Comunicación con la API de usuarios y administración |
| [js/payment.js](js/payment.js) | Pantalla de pago pendiente |
| [backend/server.js](backend/server.js) y [backend/schema.sql](backend/schema.sql) | Servidor HTTP y esquema de PostgreSQL |

## Instalación y ejecución local

Se requiere Node.js 20.18 o superior, npm y una base PostgreSQL de desarrollo. Los comandos siguientes están escritos para CMD de Windows y parten de la raíz del repositorio.

### 1. Instalar las dependencias y preparar la configuración

```cmd
cd backend
npm install
copy .env.example .env
```

Si ya existe un archivo `.env`, conserva su configuración y omite el comando de copia. En macOS o Linux, usa `cp .env.example .env`.

### 2. Configurar las variables de entorno

Completa `backend/.env` y mantén sus valores fuera del repositorio.

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | URI de conexión a la base PostgreSQL de desarrollo |
| `AUTH_SECRET` | Secreto aleatorio de al menos 32 caracteres para la autenticación |
| `PORT` | Puerto opcional del servidor. El valor predeterminado es `3000` |

Para generar un valor de `AUTH_SECRET`, ejecuta el siguiente comando y copia su salida al archivo de configuración.

```cmd
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 3. Preparar la base e iniciar el servidor

Desde la carpeta `backend/`, ejecuta los siguientes comandos.

```cmd
npm run migrate
npm run create-admin
npm start
```

El primer comando prepara las tablas. El segundo solicita las credenciales del administrador y solo es necesario para preparar ese acceso. Usar un correo de administrador existente cambia su contraseña. Al iniciar el servidor con la tabla de variantes vacía, se carga el catálogo inicial.

Abre [la tienda](http://localhost:3000/), [Mi cuenta](http://localhost:3000/cuenta.html) o [el panel de administración](http://localhost:3000/admin.html). Para comprobar que la API responde, consulta [el estado del servicio](http://localhost:3000/api/health).

La [documentación del backend](backend/README.md) detalla las rutas de la API, el modelo de datos y los comandos de desarrollo.

## Pruebas funcionales

La tabla propone un recorrido para la demostración. Los resultados esperados sirven como criterios de aceptación.

| Caso | Acción | Resultado esperado |
| --- | --- | --- |
| Catálogo | Abrir el inicio y seleccionar una categoría | La tienda muestra los productos de la categoría elegida |
| Búsqueda | Escribir `sandalo` en el buscador con todas las categorías activas | La búsqueda encuentra las coincidencias con «sándalo» sin exigir la tilde |
| Variantes | Cambiar el formato de Aura Spray y luego el aroma | Se actualizan el precio y la descripción correspondiente |
| Bolsa | Agregar dos veces la misma variante y luego elegir otro aroma | La primera línea suma dos unidades y el nuevo aroma ocupa otra línea |
| Persistencia | Recargar la tienda en el mismo navegador | Se conservan las variantes, las cantidades y el subtotal |
| Cuenta | Registrar un usuario de prueba, cerrar sesión y volver a ingresar | El perfil muestra los datos del usuario registrado |
| Administración | Cambiar el estado de un pedido de prueba existente en la base y recargar | El panel conserva el estado actualizado |
| Accesibilidad y diseño | Probar la bolsa con Tab y Escape y revisar la tienda a 375 y 1440 px | El foco recorre los controles, Escape cierra la bolsa y el contenido se adapta al ancho |

### Pruebas de integración

Desde `backend/`, define `TEST_DATABASE_URL` con la URI de una **base exclusiva de pruebas** y ejecuta `npm test`. Las pruebas escriben datos en un esquema temporal. Si se omite la variable, las pruebas de integración se saltan.

## Alcance y mejoras futuras

1. **Unificar los pedidos.** Conectar el formulario de la tienda con `POST /api/orders` para que el servidor valide precios y existencias y el panel reciba los pedidos.
2. **Sincronizar el catálogo.** Conectar la tienda y el editor administrativo a la misma fuente de productos, precios y disponibilidad.
3. **Integrar el pago.** Implementar la transacción con Webpay y verificar su resultado en el servidor antes de marcar un pedido como pagado.
4. **Preparar la publicación.** Revisar las políticas de privacidad, despacho y devoluciones antes de recibir datos reales de clientes.

## Referencias de diseño

El catálogo de DRUSA aporta la información inicial de los productos. El sitio [Raíz Aromas](https://raizaaromas.cl/) se utilizó como referencia para la presentación de la tienda.
