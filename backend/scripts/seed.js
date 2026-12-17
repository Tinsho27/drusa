'use strict';
// Carga (o completa) el catálogo desde js/products.js. No pisa precios ni stock ya existentes.
const { loadConfig } = require('../lib/config');
const { createPool } = require('../lib/db');
const catalog = require('../lib/catalog');

(async () => {
  const config = loadConfig({ ...process.env, AUTH_SECRET: process.env.AUTH_SECRET || 'x'.repeat(32) });
  const pool = createPool(config);
  try {
    const r = await catalog.seedCatalog(pool, catalog.readFrontendCatalog(config.productsFile), { stock: config.seedStock });
    console.log(`Listo: ${r.products} productos, ${r.variantsInserted} variantes nuevas.`);
    if (r.legacyProductsWithoutSlug) console.warn(`[aviso] Hay ${r.legacyProductsWithoutSlug} producto(s) antiguos sin 'slug' en la tabla Producto; no se muestran en la tienda.`);
  } finally {
    await pool.end();
  }
})().catch(err => { console.error(`Error: ${err.message}`); process.exit(1); });
