import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

async function tempDirectory(t) {
  const directory = await mkdtemp(join(tmpdir(), 'hw04-runner-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

test('source provenance identifies dirty and untracked runner inputs', async t => {
  const { captureSource } = await import('../scripts/run-provenance.mjs');
  const repo = await tempDirectory(t);
  const git = (...args) => execFileSync('git', args, { cwd: repo, stdio: 'ignore' });
  git('init');
  const runner = join(repo, 'tests/playwright');
  await mkdir(runner, { recursive: true });
  await writeFile(join(repo, '.gitignore'), 'node_modules/\n');
  await writeFile(join(runner, 'package-lock.json'), 'tracked');
  git('add', '.');
  git('-c', 'user.name=HW04', '-c', 'user.email=test@example.invalid', 'commit', '-m', 'snapshot');
  const clean = await captureSource(repo);
  assert.equal(clean.dirty, false);
  await writeFile(join(runner, 'package-lock.json'), 'modified');
  await writeFile(join(runner, 'new.mjs'), 'untracked');
  await mkdir(join(runner, 'node_modules'));
  await writeFile(join(runner, 'node_modules/ignored'), 'ignored');
  const dirty = await captureSource(repo);
  assert.equal(dirty.revision, clean.revision);
  assert.equal(dirty.dirty, true);
  assert.notEqual(dirty.inputs['tests/playwright/package-lock.json'], clean.inputs['tests/playwright/package-lock.json']);
  assert.match(dirty.inputs['tests/playwright/new.mjs'], /^[a-f0-9]{64}$/);
  assert.equal(Object.keys(dirty.inputs).length, 2);
});

test('readiness requires populated JSON on both seed endpoints and the expected frontend shells', async () => {
  const { readinessChecks, probeTarget } = await import('../scripts/preflight.mjs');
  const checks = readinessChecks({ api: 'http://127.0.0.1:3001/api', web: 'http://127.0.0.1:3002', admin: 'http://127.0.0.1:3003' });
  assert.deepEqual(checks.map(({ url }) => new URL(url).pathname), ['/api/categories', '/api/products', '/login', '/cart', '/']);
  await probeTarget(checks[1], async () => Response.json([{ id: 1 }]));
  await assert.rejects(probeTarget(checks[1], async () => Response.json([])), /seed products/);
  await assert.rejects(probeTarget(checks[1], async () => new Response('offline', { status: 503 })), /503/);
  await assert.rejects(probeTarget(checks[2], async () => new Response('<title>frontend-admin</title><div id="root"></div>')), /frontend-web/);
  await probeTarget(checks[2], async () => new Response('<title>frontend-web</title><div id="root"></div>'));
});

test('browser preflight keeps healthy projects and reports isolated launch failures', async () => {
  const { checkBrowsers } = await import('../scripts/preflight.mjs');
  const seen = [];
  const result = await checkBrowsers(['chromium', 'firefox'], async browser => {
    seen.push(browser);
    if (browser === 'firefox') throw new Error('Could not find profile folder');
    return '159.0';
  });
  assert.deepEqual(seen, ['chromium', 'firefox']);
  assert.deepEqual(result, {
    chromium: { status: 'ready', version: '159.0' },
    firefox: { status: 'blocked', error: 'Could not find profile folder' },
  });
});

test('backend preload binds an ephemeral loopback port and logs the actual address', async t => {
  const directory = await tempDirectory(t);
  const express = join(directory, 'node_modules/express');
  await mkdir(express, { recursive: true });
  await writeFile(join(express, 'index.js'), `
    const { EventEmitter } = require('node:events');
    exports.application = { listen(port, host, callback) {
      console.log(JSON.stringify({ port, host }));
      const server = new EventEmitter();
      server.address = () => ({ port: 49152 });
      server.once('listening', callback);
      queueMicrotask(() => server.emit('listening'));
      return server;
    } };
  `);
  const preload = resolve(import.meta.dirname, '../scripts/backend-loopback.cjs');
  const command = 'require("express").application.listen(3000, () => console.log("original callback"))';
  const output = execFileSync(process.execPath, ['--require', preload, '-e', command], {
    cwd: directory, encoding: 'utf8',
  });
  assert.deepEqual(output.trim().split('\n'), [
    '{"port":0,"host":"127.0.0.1"}', 'original callback', 'HW04 bound http://127.0.0.1:49152',
  ]);
});
