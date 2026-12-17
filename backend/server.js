'use strict';
const { loadConfig } = require('./lib/config');
const { createApp } = require('./lib/app');
const { createPool } = require('./lib/db');
const catalog = require('./lib/catalog');

async function main() {
  const config = loadConfig();
  const pool = createPool(config);

  // Comprueba la conexión y que las tablas existan.
  let variants;
  try {
    variants = (await pool.query('SELECT COUNT(*)::int AS n FROM Variante')).rows[0].n;
  } catch (err) {
    if (err.code === '42P01') console.error('Faltan las tablas en la base de datos. Ejecuta primero: npm run migrate');
    else console.error(`No se pudo conectar a la base de datos: ${err.message}`);
    process.exit(1);
  }

  // Primera ejecución: carga el catálogo de js/products.js.
  if (variants === 0) {
    const r = await catalog.seedCatalog(pool, catalog.readFrontendCatalog(config.productsFile), { stock: config.seedStock });
    console.log(`Catálogo cargado: ${r.products} productos, ${r.variantsInserted} variantes (stock inicial ${config.seedStock}).`);
    if (r.legacyProductsWithoutSlug) console.warn(`[aviso] Hay ${r.legacyProductsWithoutSlug} producto(s) antiguos sin 'slug' en la tabla Producto; no se muestran en la tienda.`);
  }

  const { server } = createApp(config, pool);
  server.listen(config.port, () => console.log(`Drusa escuchando en http://localhost:${config.port}`));
  const stop = () => server.close(() => pool.end().finally(() => process.exit(0)));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch(err => { console.error(err); process.exit(1); });
