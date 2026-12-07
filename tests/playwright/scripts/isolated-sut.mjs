import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { closeSync, openSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { stripVTControlCharacters } from 'node:util';
import { loopback, probeTarget, readinessChecks } from './preflight.mjs';
import { sha256, sutApps } from './run-provenance.mjs';

const running = new Set();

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

async function frontendPorts() {
  const sockets = Array.from({ length: 2 }, () => createServer());
  try {
    await Promise.all(sockets.map(socket => once(socket.listen(0, loopback), 'listening')));
    return sockets.map(socket => socket.address().port);
  } finally {
    await Promise.all(sockets.map(socket => new Promise(resolve => socket.close(resolve))));
  }
}

async function waitForService(task, description, signal, check) {
  const deadline = Date.now() + 45_000;
  let reason;
  while (Date.now() < deadline) {
    signal.throwIfAborted();
    if (!running.has(task)) {
      throw new Error(`SUT process stopped before ${description}. See ${task.logPath}.`);
    }
    try {
      const ready = await check(AbortSignal.any([signal, AbortSignal.timeout(1_000)]));
      if (ready) return ready;
    } catch (error) {
      reason = error.message;
    }
    await delay(250, undefined, { signal });
  }
  throw new Error(`SUT readiness timed out waiting for ${description}${reason ? ` (${reason})` : ''}. See ${task.logPath}.`);
}

async function waitForOrigin(task, label, signal, originPattern) {
  return waitForService(task, `${label} to bind`, signal, async () => {
    const log = stripVTControlCharacters(await readFile(task.logPath, 'utf8'));
    return originPattern.exec(log)?.[1];
  });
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
  const [webPort, adminPort] = await frontendPorts();
  const backend = startProcess(process.execPath, ['--require', backendPreload, 'server.js'], {
    cwd: join(sutDir, 'backend'),
    logPath: join(logs, 'backend.log'),
  });
  const backendOrigin = await waitForOrigin(backend, 'copied backend', signal, /^HW04 bound (http:\/\/127\.0\.0\.1:\d+)$/m);
  const api = `${backendOrigin}/api`;

  const frontendEnv = { ...process.env, VITE_API_URL: api };
  async function startFrontend(name, port) {
    const task = startProcess(process.execPath, ['node_modules/vite/bin/vite.js', '--host', loopback, '--port', String(port), '--strictPort'], {
      cwd: join(sutDir, name), env: frontendEnv, logPath: join(logs, `${name}.log`),
    });
    const origin = await waitForOrigin(task, name, signal, /Local:\s+(http:\/\/127\.0\.0\.1:\d+)/);
    if (origin !== `http://${loopback}:${port}`) throw new Error(`Unexpected ${name} origin: ${origin}`);
    return { origin, task };
  }
  const web = await startFrontend('frontend-web', webPort);
  const admin = await startFrontend('frontend-admin', adminPort);
  const origins = { api, web: web.origin, admin: admin.origin };
  const checks = readinessChecks(origins);
  const services = new Map([[backendOrigin, backend], [web.origin, web.task], [admin.origin, admin.task]]);
  for (const check of checks) {
    const task = services.get(new URL(check.url).origin);
    await waitForService(task, check.url, signal, async timeout => {
      await probeTarget(check, fetch, timeout);
      return true;
    });
  }

  const sqlite = join(sutDir, 'backend', 'database.sqlite');
  if (!(await stat(sqlite)).isFile()) throw new Error(`The isolated SQLite database was not created at ${sqlite}.`);
  return { ...origins, sqlite, readiness: checks.map(check => check.url) };
}
