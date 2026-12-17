-- Esquema de Drusa para PostgreSQL / Supabase.
-- Es IDEMPOTENTE: se puede ejecutar varias veces y también sobre una base que ya tiene las tablas de
-- docs/esquema_bd.sql (no borra ni modifica datos existentes; solo agrega lo que falta).
--
-- Cambios respecto a docs/esquema_bd.sql:
--  * Variante (nueva): cada combinación producto + aroma + formato tiene id estable, precio y stock
--    (docs/DEVELOPMENT.md lo pide). Producto deja de usar precio/stock_actual/stock_critico.
--  * Producto.slug: id público estable ('aura', 'vela', ...) que usa el frontend. Producto.activo: ocultar sin borrar.
--  * Detalle_Pedido guarda id_variante y una copia de nombre/aroma/formato del producto comprado.
--  * Pedido.fecha pasa a TIMESTAMPTZ (se asume que los valores existentes estaban en UTC, que es la zona de Supabase).
--  * Usuario (nueva): cuentas de clientes de la tienda (nombre, correo único y hash scrypt de la contraseña).
--  * Row Level Security activado en todas las tablas: la API pública de Supabase (clave anon) NO puede leerlas
--    ni escribirlas; solo el backend, que se conecta con el rol postgres.

CREATE TABLE IF NOT EXISTS Administrador (
  id_admin SERIAL PRIMARY KEY,
  correo VARCHAR(150) UNIQUE NOT NULL,
  contrasena_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS Usuario (
  id_usuario SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) UNIQUE NOT NULL,
  contrasena_hash VARCHAR(255) NOT NULL,
  fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Categoria (
  id_categoria SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Producto (
  id_producto SERIAL PRIMARY KEY,
  id_categoria INT REFERENCES Categoria(id_categoria),
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  url_imagen VARCHAR(255),
  es_destacado BOOLEAN DEFAULT FALSE
);
ALTER TABLE Producto ADD COLUMN IF NOT EXISTS slug VARCHAR(100);
ALTER TABLE Producto ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS ux_producto_slug ON Producto(slug);

-- Si la tabla viene del esquema anterior, precio ya no se usa en Producto: se permite NULL para poder insertar sin él.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = current_schema() AND table_name = 'producto' AND column_name = 'precio') THEN
    ALTER TABLE Producto ALTER COLUMN precio DROP NOT NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS Variante (
  id_variante SERIAL PRIMARY KEY,
  id_producto INT NOT NULL REFERENCES Producto(id_producto) ON DELETE CASCADE,
  aroma VARCHAR(100) NOT NULL,
  formato VARCHAR(50) NOT NULL,
  precio INT NOT NULL CHECK (precio >= 0),
  stock_actual INT NOT NULL DEFAULT 0 CHECK (stock_actual >= 0),
  stock_critico INT NOT NULL DEFAULT 2 CHECK (stock_critico >= 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (id_producto, aroma, formato)
);

CREATE TABLE IF NOT EXISTS Pedido (
  id_pedido SERIAL PRIMARY KEY,
  fecha TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  nombre_cliente VARCHAR(100) NOT NULL,
  email_cliente VARCHAR(150) NOT NULL,
  direccion_despacho TEXT NOT NULL,
  comuna_region VARCHAR(100) NOT NULL,
  monto_subtotal INT NOT NULL,
  costo_envio INT NOT NULL,
  monto_total INT NOT NULL,
  estado_pago VARCHAR(50) DEFAULT 'Pendiente',
  estado_pedido VARCHAR(50) DEFAULT 'Recibido'
);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = current_schema() AND table_name = 'pedido' AND column_name = 'fecha'
               AND data_type = 'timestamp without time zone') THEN
    ALTER TABLE Pedido ALTER COLUMN fecha TYPE TIMESTAMPTZ USING fecha AT TIME ZONE 'UTC';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS Detalle_Pedido (
  id_detalle SERIAL PRIMARY KEY,
  id_pedido INT REFERENCES Pedido(id_pedido) ON DELETE CASCADE,
  cantidad INT NOT NULL,
  precio_unitario INT NOT NULL
);
ALTER TABLE Detalle_Pedido ADD COLUMN IF NOT EXISTS id_variante INT REFERENCES Variante(id_variante);
ALTER TABLE Detalle_Pedido ADD COLUMN IF NOT EXISTS nombre_producto VARCHAR(150);
ALTER TABLE Detalle_Pedido ADD COLUMN IF NOT EXISTS aroma VARCHAR(100);
ALTER TABLE Detalle_Pedido ADD COLUMN IF NOT EXISTS formato VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_pedido_fecha ON Pedido(fecha);
CREATE INDEX IF NOT EXISTS idx_detalle_pedido ON Detalle_Pedido(id_pedido);
CREATE INDEX IF NOT EXISTS idx_variante_producto ON Variante(id_producto);

ALTER TABLE Administrador ENABLE ROW LEVEL SECURITY;
ALTER TABLE Usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE Categoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE Producto ENABLE ROW LEVEL SECURITY;
ALTER TABLE Variante ENABLE ROW LEVEL SECURITY;
ALTER TABLE Pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE Detalle_Pedido ENABLE ROW LEVEL SECURITY;
