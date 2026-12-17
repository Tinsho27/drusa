'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const { HttpError } = require('./http');
const { tx } = require('./db');

// Lee el catálogo desde js/products.js para tener una única fuente de verdad al cargar datos iniciales.
function readFrontendCatalog(file) {
  const code = fs.readFileSync(file, 'utf8');
  return vm.runInNewContext(`${code}\n;PRODUCTS`, {}, { timeout: 1000 });
}

// Inserta lo que falte. No pisa precios ni stock ya existentes, y no cambia los ids de variantes.
async function seedCatalog(pool, products, { stock = 10, criticalStock = 2 } = {}) {
  return tx(pool, async c => {
    let variants = 0;
    for (const p of products) {
      let cat = (await c.query('SELECT id_categoria FROM Categoria WHERE nombre = $1 ORDER BY id_categoria LIMIT 1', [p.category])).rows[0];
      if (!cat) cat = (await c.query('INSERT INTO Categoria (nombre) VALUES ($1) RETURNING id_categoria', [p.category])).rows[0];
      const image = p.image.startsWith('/') ? p.image : `/${p.image}`;
      const prod = (await c.query(
        `INSERT INTO Producto (slug, id_categoria, nombre, descripcion, url_imagen)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO UPDATE SET id_categoria = EXCLUDED.id_categoria, nombre = EXCLUDED.nombre,
           descripcion = EXCLUDED.descripcion, url_imagen = EXCLUDED.url_imagen
         RETURNING id_producto`,
        [p.id, cat.id_categoria, p.name, p.description, image])).rows[0];
      for (const aromaItem of p.aromas) {
        const aroma = typeof aromaItem === 'string' ? aromaItem : aromaItem.name;
        for (const size of p.sizes) {
          const r = await c.query(
            `INSERT INTO Variante (id_producto, aroma, formato, precio, stock_actual, stock_critico)
             VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id_producto, aroma, formato) DO NOTHING`,
            [prod.id_producto, aroma, size.label, size.price, stock, criticalStock]);
          variants += r.rowCount;
        }
      }
    }
    const legacy = (await c.query('SELECT COUNT(*)::int AS n FROM Producto WHERE slug IS NULL')).rows[0].n;
    return { products: products.length, variantsInserted: variants, legacyProductsWithoutSlug: legacy };
  });
}

async function listProducts(db, { category } = {}) {
  const { rows } = await db.query(`
    SELECT p.slug, p.nombre, p.descripcion, p.url_imagen, p.es_destacado, c.nombre AS categoria,
           v.id_variante, v.aroma, v.formato, v.precio, v.stock_actual
    FROM Producto p
    JOIN Categoria c ON c.id_categoria = p.id_categoria
    JOIN Variante v ON v.id_producto = p.id_producto
    WHERE p.activo AND v.activo AND p.slug IS NOT NULL
    ORDER BY p.id_producto, v.id_variante`);
  const byProduct = new Map();
  for (const r of rows) {
    if (category && r.categoria !== category) continue;
    let prod = byProduct.get(r.slug);
    if (!prod) {
      prod = {
        id: r.slug, name: r.nombre, category: r.categoria, description: r.descripcion,
        imageUrl: r.url_imagen, featured: !!r.es_destacado, variants: [],
      };
      byProduct.set(r.slug, prod);
    }
    prod.variants.push({
      id: r.id_variante, aroma: r.aroma, size: r.formato, priceCLP: r.precio,
      stock: r.stock_actual, inStock: r.stock_actual > 0, imageUrl: r.url_imagen,
    });
  }
  return [...byProduct.values()];
}

// ---- Administración ----
async function adminListProducts(db) {
  const { rows } = await db.query(`
    SELECT p.slug, p.nombre, p.activo AS p_activo, c.nombre AS categoria,
           v.id_variante, v.aroma, v.formato, v.precio, v.stock_actual, v.stock_critico, v.activo AS v_activo
    FROM Producto p JOIN Categoria c ON c.id_categoria = p.id_categoria
    JOIN Variante v ON v.id_producto = p.id_producto
    WHERE p.slug IS NOT NULL
    ORDER BY p.id_producto, v.id_variante`);
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.slug)) map.set(r.slug, { id: r.slug, name: r.nombre, category: r.categoria, active: r.p_activo, variants: [] });
    map.get(r.slug).variants.push({
      id: r.id_variante, aroma: r.aroma, size: r.formato, priceCLP: r.precio, stock: r.stock_actual,
      criticalStock: r.stock_critico, lowStock: r.stock_actual <= r.stock_critico, active: r.v_activo,
    });
  }
  return [...map.values()];
}

async function lowStock(db) {
  const { rows } = await db.query(`
    SELECT v.id_variante AS id, p.nombre AS product, v.aroma, v.formato AS size,
           v.stock_actual AS stock, v.stock_critico AS "criticalStock"
    FROM Variante v JOIN Producto p ON p.id_producto = v.id_producto
    WHERE v.activo AND p.activo AND v.stock_actual <= v.stock_critico
    ORDER BY v.stock_actual, v.id_variante`);
  return rows;
}

const INT_MAX = 2_147_483_647;

async function updateVariant(db, id, body) {
  const sets = [];
  const values = [];
  const errors = {};
  const intField = (key, column, max) => {
    if (body[key] === undefined) return;
    if (!Number.isInteger(body[key]) || body[key] < 0 || body[key] > max) errors[key] = `Debe ser un entero entre 0 y ${max}.`;
    else { values.push(body[key]); sets.push(`${column} = $${values.length}`); }
  };
  intField('priceCLP', 'precio', 10_000_000);
  intField('stock', 'stock_actual', 1_000_000);
  intField('criticalStock', 'stock_critico', 1_000_000);
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') errors.active = 'Debe ser verdadero o falso.';
    else { values.push(body.active); sets.push(`activo = $${values.length}`); }
  }
  if (Object.keys(errors).length || !sets.length) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Datos inválidos.', Object.keys(errors).length ? errors : { body: 'Indica al menos un campo a modificar.' });
  }
  values.push(id);
  const r = await db.query(`UPDATE Variante SET ${sets.join(', ')} WHERE id_variante = $${values.length}`, values);
  if (!r.rowCount) throw new HttpError(404, 'NOT_FOUND', 'Variante no encontrada.');
  return (await adminListProducts(db)).flatMap(p => p.variants).find(v => v.id === id);
}

module.exports = { readFrontendCatalog, seedCatalog, listProducts, adminListProducts, lowStock, updateVariant, INT_MAX };
