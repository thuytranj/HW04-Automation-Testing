import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import project from '../data/project.json' with { type: 'json' };
import { interruptProcesses, startIsolatedSut, startProcess, stopProcesses } from './isolated-sut.mjs';
import { captureRuntime, captureSource } from './run-provenance.mjs';

const workspace = resolve(import.meta.dirname, '..');
const repo = resolve(workspace, '../..');
const artifacts = join(repo, 'artifacts', 'hw04');
const cli = join(workspace, 'node_modules', '@playwright', 'test', 'cli.js');
const browserEnv = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: join(artifacts, 'browsers') };

const [mode, ...args] = process.argv.slice(2);
const { values } = parseArgs({ args, options: { feature: { type: 'string' }, browser: { type: 'string' } } });
const features = Object.keys(project.features);

if (values.feature && !features.includes(values.feature)) throw new Error(`Unknown feature: ${values.feature}`);
if (values.browser && !project.browsers.includes(values.browser)) throw new Error(`Unknown browser: ${values.browser}`);

const selectedFeatures = values.feature ? [values.feature] : features;
const selectedBrowsers = values.browser ? [values.browser] : project.browsers;
const matrix = selectedFeatures.flatMap(feature => selectedBrowsers.map(browser => ({ feature, browser })));
const shutdown = new AbortController();

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    shutdown.abort(new Error(`Run interrupted by ${signal}.`));
    interruptProcesses();
  });
}

try {
  if (mode === 'list') {
    console.table(matrix);
  } else if (mode === 'install-browsers') {
    const result = await startProcess(process.execPath, [cli, 'install', ...selectedBrowsers], { cwd: workspace, env: browserEnv }).done;
    process.exitCode = result.exitCode;
  } else if (mode === 'smoke' || mode === 'functional') {
    if (mode === 'functional') await requireFunctionalSpecs();
    await runMatrix();
  } else {
    throw new Error('Use npm run matrix:list, npm run browsers:install, npm run smoke or npm test.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await stopProcesses();
}

async function requireFunctionalSpecs() {
  for (const feature of selectedFeatures) {
    const directory = join(workspace, 'specs', feature);
    const files = existsSync(directory) ? await readdir(directory, { recursive: true }) : [];
    if (!files.some(file => file.endsWith('.spec.ts'))) {
      throw new Error(`No approved functional specs in specs/${feature}/. Use npm run smoke for framework checks.`);
    }
  }
}

async function runMatrix() {
  const startedAt = new Date().toISOString();
  const runId = `${startedAt.replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`;
  const runDir = join(artifacts, 'runs', runId);
  const sutDir = join(artifacts, 'sut', runId);
  const manifest = { schemaVersion: 2, runId, mode, startedAt, planned: matrix, results: [] };
  const manifestPath = join(runDir, 'run.json');

  await mkdir(join(artifacts, 'runs'), { recursive: true });
  await mkdir(join(artifacts, 'sut'), { recursive: true });
  await mkdir(runDir);
  await mkdir(sutDir);
  console.log(`Run ${runId} (${mode}): ${matrix.length} combinations · ${relative(repo, manifestPath)}`);

  try {
    manifest.source = await captureSource(repo);
    manifest.sourceRevision = manifest.source.revision;
    const require = createRequire(import.meta.url);
    manifest.runtime = captureRuntime(require('@playwright/test/package.json').version);
    manifest.sut = await startIsolatedSut({
      repo, sutDir, inputs: manifest.source.inputs, signal: shutdown.signal,
      backendPreload: join(import.meta.dirname, 'backend-loopback.cjs'),
    });
    for (const { feature, browser } of matrix) {
      shutdown.signal.throwIfAborted();
      const output = join(runDir, feature, browser);
      await mkdir(output, { recursive: true });
      // Keep macOS Firefox out of the user's protected Firefox app-data directory.
      const firefoxAppData = browser === 'firefox' && process.platform === 'darwin' ? join(output, 'firefox-app-data') : undefined;
      if (firefoxAppData) await mkdir(firefoxAppData, { mode: 0o700 });
      const combinationStart = new Date().toISOString();
      const result = await startProcess(process.execPath, [cli, 'test', '--project', browser], {
        cwd: workspace,
        env: {
          ...browserEnv,
          HW04_RUN_ID: runId,
          HW04_MODE: mode,
          HW04_FEATURE: feature,
          HW04_BROWSER: browser,
          HW04_STARTED_AT: combinationStart,
          HW04_OUTPUT: output,
          HW04_REVISION: manifest.sourceRevision,
          HW04_WEB_URL: manifest.sut.web,
          HW04_ADMIN_URL: manifest.sut.admin,
          HW04_API_URL: manifest.sut.api,
          ...(firefoxAppData && { HW04_FIREFOX_APP_DATA: firefoxAppData }),
        },
      }).done;
      const report = join(output, 'html', 'index.html');
      manifest.results.push({
        feature, browser, startedAt: combinationStart, finishedAt: new Date().toISOString(),
        exitCode: result.exitCode,
        ...(existsSync(report) && { html: relative(repo, report) }),
      });
    }
    const finalSource = await captureSource(repo);
    if (manifest.sourceRevision !== finalSource.revision ||
        JSON.stringify(manifest.source.inputs) !== JSON.stringify(finalSource.inputs)) {
      throw new Error('Runner or SUT inputs changed during the run. Use a stable checkout for reproducible evidence.');
    }
    process.exitCode = manifest.results.some(result => result.exitCode || !result.html) ? 1 : 0;
  } catch (error) {
    manifest.error = error.message;
    throw error;
  } finally {
    manifest.finishedAt = new Date().toISOString();
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }
}
