const { resolve } = require('node:path');

// Preload in the copied backend process only. The SUT hardcodes its listen port.
const express = require(resolve('node_modules/express'));
const listen = express.application.listen;

express.application.listen = function (_sourcePort, ...args) {
  const server = listen.call(this, 0, '127.0.0.1', ...args);
  server.once('listening', () => {
    console.log(`HW04 bound http://127.0.0.1:${server.address().port}`);
  });
  return server;
};
