const { resolve } = require('node:path');

// Preload in the copied backend process only. The SUT hardcodes its listen port.
const express = require(resolve('node_modules/express'));
const listen = express.application.listen;
const port = Number(process.env.HW04_BACKEND_PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('The isolated backend requires a valid HW04_BACKEND_PORT.');
}

express.application.listen = function (_sourcePort, ...args) {
  return listen.call(this, port, '127.0.0.1', ...args);
};
