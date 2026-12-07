import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import zip from 'playwright-core/lib/utilsBundle';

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

const startedAt = '2026-12-07T15:00:00.000Z';
const unit = { feature: 'FR-03', browser: 'chromium', startedAt, exitCode: 0 };
const run = { runId: 'runner-test', mode: 'smoke', sourceRevision: 'test-revision' };
const title = `Framework smoke · FR-03 · chromium · Run by: 23120367 · ${startedAt}`;
const metadata = { ...unit, runId: run.runId, sourceRevision: run.sourceRevision, operator: 'Run by: 23120367', locale: 'vi-VN', runKind: 'Framework smoke' };
delete metadata.exitCode;
const stats = { expected: 1, unexpected: 0, flaky: 0, skipped: 0 };

async function writeReports(directory, changes = {}) {
  const { htmlTitle = title, htmlStats = stats, project = unit.browser, attemptStatus = 'passed', omitDetails = false } = changes;
  const html = new zip.yazl.ZipFile();
  const files = [{ fileId: 'file-id', tests: [{ testId: 'test-id', projectName: unit.browser, outcome: 'expected', results: [{ retry: 0, status: attemptStatus }] }] }];
  if (!omitDetails) html.addBuffer(Buffer.from(JSON.stringify(files[0])), 'file-id.json');
  html.addBuffer(Buffer.from(JSON.stringify({ options: { title: htmlTitle }, metadata, stats: { ...htmlStats, total: 1 }, projectNames: [unit.browser], files })), 'report.json');
  html.end();
  const archive = [];
  for await (const chunk of html.outputStream) archive.push(chunk);
  await mkdir(join(directory, 'html'), { recursive: true });
  await writeFile(join(directory, 'html/index.html'), `<!doctype html><template id="playwrightReportBase64">data:application/zip;base64,${Buffer.concat(archive).toString('base64')}</template>`);
  const suites = [{ specs: [{ id: 'test-id', tests: [{ projectName: project, status: 'expected', results: [{ retry: 0, status: 'passed' }] }] }] }];
  await writeFile(join(directory, 'results.json'), JSON.stringify({ suites, stats, config: { metadata } }));
}

test('report reconciliation detects mismatched metadata, totals, project and absent files', async t => {
  const { reconcileReport } = await import('../scripts/report-reconciliation.mjs');
  const directory = await tempDirectory(t);
  await assert.rejects(reconcileReport(directory, run, unit), /report.*missing/i);
  await writeReports(directory);
  assert.deepEqual((await reconcileReport(directory, run, unit)).counts, stats);
  await writeReports(directory, { htmlTitle: 'wrong title' });
  await assert.rejects(reconcileReport(directory, run, unit), /HTML title/);
  await writeReports(directory, { htmlStats: { ...stats, expected: 0 } });
  await assert.rejects(reconcileReport(directory, run, unit), /HTML count/);
  await writeReports(directory, { project: 'firefox' });
  await assert.rejects(reconcileReport(directory, run, unit), /JSON project/);
  await writeReports(directory, { attemptStatus: 'failed' });
  await assert.rejects(reconcileReport(directory, run, unit), /HTML attempt status/);
  await writeReports(directory, { omitDetails: true });
  await assert.rejects(reconcileReport(directory, run, unit), /HTML case details missing/);
  await writeFile(join(directory, 'html/index.html'), '<script>const fake = "data:application/zip;base64,AAAA";</script>');
  await assert.rejects(reconcileReport(directory, run, unit), /no embedded Playwright data/);
});

test('matrix bookkeeping distinguishes blocked and missing units and rejects duplicates', async () => {
  const { reconcileMatrix } = await import('../scripts/report-reconciliation.mjs');
  const firefox = { ...unit, browser: 'firefox' };
  const planned = [unit, firefox];
  assert.deepEqual(reconcileMatrix({ planned, results: [unit] }), ['FR-03/firefox']);
  assert.deepEqual(reconcileMatrix({ planned, results: [unit], blocked: [firefox] }), []);
  assert.throws(() => reconcileMatrix({ planned, results: [unit], blocked: [unit] }), /duplicate run unit/);
});

test('inherited reporter options cannot redirect output or open a browser', async () => {
  const { controlledReportEnv } = await import('../scripts/run-provenance.mjs');
  const env = controlledReportEnv({
    PATH: '/usr/bin', PLAYWRIGHT_HTML_REPORT: '/old-evidence', PLAYWRIGHT_HTML_TITLE: 'external',
    PW_TEST_HTML_REPORT_OPEN: 'always', PLAYWRIGHT_JSON_OUTPUT_FILE: '/old-evidence/results.json',
    PLAYWRIGHT_HTML_ONLY_FAILURES: '1', PLAYWRIGHT_JSON_ONLY_FAILURES: '1',
  });
  assert.deepEqual(env, { PATH: '/usr/bin' });
});
