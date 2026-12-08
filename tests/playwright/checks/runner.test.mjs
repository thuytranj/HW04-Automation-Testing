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
  const { htmlTitle = title, htmlStats = stats, project = unit.browser, attemptStatus = 'passed',
    omitDetails = false, functional = false, mutate = () => {} } = changes;
  const reportMetadata = { ...metadata, runKind: functional ? 'Functional tests' : metadata.runKind };
  const reportStats = functional ? { ...stats, unexpected: 1 } : stats;
  const cases = [{ id: 'test-id', status: 'expected', attempt: { retry: 0, status: 'passed', startTime: startedAt } }];
  if (functional) {
    cases.push({
      id: 'failed-test-id', status: 'unexpected',
      attempt: { retry: 0, status: 'failed', startTime: '2026-12-07T15:01:00.000Z' },
    });
  }
  const specs = cases.map(({ id, status, attempt }) => ({
    id, tests: [{ projectName: project, status, results: [attempt] }],
  }));
  const tests = cases.map(({ id, status, attempt }, index) => ({
    testId: id, projectName: unit.browser, outcome: status,
    results: [{ ...attempt, status: index === 0 ? attemptStatus : attempt.status }],
  }));
  const overview = {
    options: { title: functional ? htmlTitle.replace('Framework smoke', 'Functional tests') : htmlTitle },
    metadata: reportMetadata,
    stats: { ...(functional ? reportStats : htmlStats), total: cases.length },
    projectNames: [unit.browser],
    files: [{ fileId: 'file-id', tests: structuredClone(tests) }],
  };
  const details = omitDetails ? [] : [{ fileId: 'file-id', tests }];
  const json = { suites: [{ specs }], stats: reportStats, config: { metadata: reportMetadata } };
  mutate({ overview, details, json });

  const html = new zip.yazl.ZipFile();
  for (const file of details) {
    html.addBuffer(Buffer.from(JSON.stringify(file)), `${file.fileId}.json`);
  }
  html.addBuffer(Buffer.from(JSON.stringify(overview)), 'report.json');
  html.end();
  const archive = [];
  for await (const chunk of html.outputStream) archive.push(chunk);
  await mkdir(join(directory, 'html'), { recursive: true });
  await writeFile(join(directory, 'html/index.html'), `<!doctype html><template id="playwrightReportBase64">data:application/zip;base64,${Buffer.concat(archive).toString('base64')}</template>`);
  await writeFile(join(directory, 'results.json'), JSON.stringify(json));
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

const functionalRun = { ...run, mode: 'functional' };
const functionalUnit = { ...unit, exitCode: 1 };

test('report reconciliation matches cases by identity when HTML case order differs', async t => {
  const { reconcileReport } = await import('../scripts/report-reconciliation.mjs');
  const directory = await tempDirectory(t);
  await mkdir(join(directory, 'html/data'), { recursive: true });
  await writeFile(join(directory, 'html/data/trace.zip'), 'fixture');
  await writeReports(directory, {
    functional: true,
    mutate({ overview, details }) {
      overview.files[0].tests.reverse();
      const attachments = [{ path: 'data/trace.zip' }];
      overview.files[0].tests[0].results[0].attachments = attachments;
      details[0].tests[1].results[0].attachments = attachments;
    },
  });
  const report = await reconcileReport(directory, functionalRun, functionalUnit);
  assert.deepEqual(report.caseIds, ['test-id', 'failed-test-id']);
  assert.deepEqual(report.counts, { expected: 1, unexpected: 1, flaky: 0, skipped: 0 });
  assert.equal(report.attempts, 2);
  assert.equal(report.attachmentLinks, 1);
});

test('report reconciliation rejects missing and duplicate IDs in each report view', async t => {
  const { reconcileReport } = await import('../scripts/report-reconciliation.mjs');
  const directory = await tempDirectory(t);
  const sources = {
    JSON: ({ json }) => json.suites[0].specs,
    'HTML summary': ({ overview }) => overview.files[0].tests,
    'HTML detail': ({ details }) => details[0].tests,
  };
  for (const [source, cases] of Object.entries(sources)) {
    const key = source === 'JSON' ? 'id' : 'testId';
    for (const [kind, pattern] of [['missing', /Missing.*case ID/], ['duplicate', /Duplicate.*case ID/]]) {
      await t.test(`${source}: ${kind}`, async () => {
        await writeReports(directory, {
          functional: true,
          mutate(reports) {
            const tests = cases(reports);
            if (kind === 'missing') delete tests[1][key];
            else tests[1][key] = tests[0][key];
          },
        });
        await assert.rejects(reconcileReport(directory, functionalRun, functionalUnit), pattern);
      });
    }
  }
  await t.test('duplicate case across HTML files', async () => {
    await writeReports(directory, {
      functional: true,
      mutate({ overview, details }) {
        overview.files.push({ fileId: 'duplicate-file', tests: [overview.files[0].tests[0]] });
        details.push({ fileId: 'duplicate-file', tests: [details[0].tests[0]] });
      },
    });
    await assert.rejects(reconcileReport(directory, functionalRun, functionalUnit), /Duplicate.*case ID/);
  });
});

test('report reconciliation rejects genuine metadata, case, attempt and attachment mismatches after reordering', async t => {
  const { reconcileReport } = await import('../scripts/report-reconciliation.mjs');
  const directory = await tempDirectory(t);
  const mismatches = [
    ['metadata', ({ overview }) => { overview.metadata.locale = 'en-US'; }, /metadata mismatch: locale/],
    ['missing case from detail', ({ details }) => { details.tests.pop(); }, /HTML case IDs differ/],
    ['different case ID in detail', ({ details }) => { details.tests[1].testId = 'unrelated'; }, /HTML case IDs differ/],
    ['case ID absent from JSON', ({ json }) => { json.suites[0].specs[1].id = 'unrelated'; }, /HTML case or attempt mismatch/],
    ['summary project', ({ overview }) => { overview.files[0].tests[0].projectName = 'firefox'; }, /HTML case or attempt mismatch/],
    ['detail project', ({ detail }) => { detail.projectName = 'firefox'; }, /HTML case detail mismatch/],
    ['outcome', ({ detail }) => { detail.outcome = 'flaky'; }, /HTML case detail mismatch/],
    ['summary attempt count', ({ overview }) => { overview.files[0].tests[0].results.pop(); }, /HTML case or attempt mismatch/],
    ['summary attempt start time', ({ overview }) => { overview.files[0].tests[0].results[0].startTime = startedAt; }, /HTML summary attempt startTime mismatch/],
    ['detail attempt count', ({ detail }) => { detail.results.pop(); }, /HTML case detail mismatch/],
    ['retry number', ({ detail }) => { detail.results[0].retry = 1; }, /HTML attempt retry mismatch/],
    ['attempt status', ({ detail }) => { detail.results[0].status = 'passed'; }, /HTML attempt status mismatch/],
    ['attempt start time', ({ detail }) => { detail.results[0].startTime = startedAt; }, /HTML attempt startTime mismatch/],
    ['missing summary attachment', ({ overview }) => { overview.files[0].tests[0].results[0].attachments = [{ path: 'data/missing.zip' }]; }, /HTML attachment missing/],
    ['missing attachment file', ({ detail }) => { detail.results[0].attachments = [{ path: 'data/missing.zip' }]; }, /HTML attachment missing/],
    ['attachment outside report', ({ detail }) => { detail.results[0].attachments = [{ path: 'data/../index.html' }]; }, /Invalid HTML attachment path/],
  ];
  for (const [name, change, pattern] of mismatches) {
    await t.test(name, async () => {
      await writeReports(directory, {
        functional: true,
        mutate({ overview, details, json }) {
          overview.files[0].tests.reverse();
          change({ detail: details[0].tests[1], overview, details: details[0], json });
        },
      });
      await assert.rejects(reconcileReport(directory, functionalRun, functionalUnit), pattern);
    });
  }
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
