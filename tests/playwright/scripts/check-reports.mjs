import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { reconcileMatrix, reconcileReport } from './report-reconciliation.mjs';

try {
  const [path] = process.argv.slice(2);
  if (!path || process.argv.length !== 3) throw new Error('Use npm run report:check -- <run-directory>');
  const directory = resolve(import.meta.dirname, '../../..', path);
  const run = JSON.parse(await readFile(join(directory, 'run.json'), 'utf8'));
  const missing = reconcileMatrix(run);
  const blocked = run.blocked ?? [];
  const reports = [];
  for (const unit of run.results) {
    const { feature, browser } = unit;
    const report = await reconcileReport(join(directory, feature, browser), run, unit);
    reports.push({ feature, browser, ...report });
  }
  console.log(JSON.stringify({ runId: run.runId, planned: run.planned.length, verified: reports.length, blocked, missing, reports }, null, 2));
  if (blocked.length || missing.length) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
