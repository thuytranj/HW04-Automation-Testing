import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { closeSync, openSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { sha256, sutApps } from './run-provenance.mjs';

const running = new Set();
const host = '127.0.0.1';

export function startProcess(command, args, { cwd, env = process.env, logPath } = {}) {
  const log = logPath ? openSync(logPath, 'a') : undefined;
  let child;
  try {
    child = spawn(command, args, {
      cwd,
      env,
      detached: true,
      stdio: log === undefined ? 'inherit' : ['ignore', log, log],
    });
  } finally {
    if (log !== undefined) closeSync(log);
  }

  const task = { child, logPath };
  running.add(task);
  task.done = new Promise(resolve => {
    child.once('error', error => resolve({ exitCode: 1, error }));
    child.once('close', (code, signal) => resolve({ exitCode: code ?? 1, signal }));
  }).then(result => {
    running.delete(task);
    return result;
  });
  return task;
}

function signalProcess(task, signal) {
  if (!task.child.pid) return;
  try {
    process.kill(-task.child.pid, signal);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

export function interruptProcesses() {
  for (const task of running) signalProcess(task, 'SIGTERM');
}

export async function stopProcesses() {
  interruptProcesses();
  const finished = Promise.all([...running].map(task => task.done));
  await Promise.race([finished, delay(3_000, undefined, { ref: false })]);
  for (const task of running) signalProcess(task, 'SIGKILL');
  await finished;
}

async function localPorts() {
  const sockets = Array.from({ length: 3 }, () => createServer());
  try {
    await Promise.all(sockets.map(socket => once(socket.listen(0, host), 'listening')));
    return sockets.map(socket => socket.address().port);
  } finally {
    await Promise.all(sockets.map(socket => new Promise(resolve => socket.close(resolve))));
  }
}

async function waitForService(task, url, signal, check = async () => true) {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    signal.throwIfAborted();
    if (!running.has(task)) {
      throw new Error(`SUT process stopped before ${url} was ready. See ${task.logPath}.`);
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(1_000)]) });
      if (response.ok && await check(response)) return;
    } catch {
      // The process may have started before its socket or SQLite seed was ready.
    }
    await delay(250, undefined, { signal });
  }
  throw new Error(`SUT readiness timed out at ${url}. See ${task.logPath}.`);
}

export async function startIsolatedSut({ repo, sutDir, inputs, signal, backendPreload }) {
  const logs = join(sutDir, 'logs');
  await mkdir(logs);
  for (const [file, hash] of Object.entries(inputs)) {
    if (!sutApps.includes(file.split('/')[0])) continue;
    signal.throwIfAborted();
    const content = await readFile(join(repo, file));
    if (sha256(content) !== hash) throw new Error(`SUT source changed after capture: ${file}`);
    const target = join(sutDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, { flag: 'wx' });
  }
  for (const name of sutApps) {
    signal.throwIfAborted();
    const cwd = join(sutDir, name);
    const logPath = join(logs, `${name}-npm-ci.log`);
    const result = await startProcess('npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund'], { cwd, logPath }).done;
    if (result.exitCode) throw new Error(`npm ci failed for ${name}. See ${logPath}.`, { cause: result.error });
  }

  signal.throwIfAborted();
  const [backendPort, webPort, adminPort] = await localPorts();
  const { api, web, admin } = {
    api: `http://${host}:${backendPort}/api`,
    web: `http://${host}:${webPort}`,
    admin: `http://${host}:${adminPort}`,
  };
  const backend = startProcess(process.execPath, ['--require', backendPreload, 'server.js'], {
    cwd: join(sutDir, 'backend'),
    env: { ...process.env, HW04_BACKEND_PORT: String(backendPort) },
    logPath: join(logs, 'backend.log'),
  });
  await waitForService(backend, `${api}/categories`, signal, async response => {
    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0;
  });

  const frontendEnv = { ...process.env, VITE_API_URL: api };
  for (const [name, port, url] of [['frontend-web', webPort, web], ['frontend-admin', adminPort, admin]]) {
    const task = startProcess(process.execPath, ['node_modules/vite/bin/vite.js', '--host', host, '--port', String(port), '--strictPort'], {
      cwd: join(sutDir, name), env: frontendEnv, logPath: join(logs, `${name}.log`),
    });
    await waitForService(task, url, signal);
  }

  const sqlite = join(sutDir, 'backend', 'database.sqlite');
  if (!(await stat(sqlite)).isFile()) throw new Error(`The isolated SQLite database was not created at ${sqlite}.`);
  return { api, web, admin, sqlite };
}
