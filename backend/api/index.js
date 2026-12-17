'use strict';
const { loadConfig } = require('../lib/config');
const { createApp } = require('../lib/app');
const { createPool } = require('../lib/db');

let ready;
function init() {
  if (!ready) {
    const config = loadConfig();
    const pool = createPool(config);
    const { server } = createApp(config, pool);
    ready = Promise.resolve(server);
  }
  return ready;
}

module.exports = async (req, res) => {
  const server = await init();
  server.emit('request', req, res);
};
