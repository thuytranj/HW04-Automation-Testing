import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { release } from 'node:os';
import { join } from 'node:path';

export const sutApps = ['backend', 'frontend-web', 'frontend-admin'];
const runnerDirectory = 'tests/playwright';
const excluded = /^(?:node_modules|\.git|\.env(?:\..*)?|database\.sqlite(?:-.*)?)$/;

export function sha256(contents) {
  return createHash('sha256').update(contents).digest('hex');
}

export async function captureSource(repo) {
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' });
  const revision = git('rev-parse', 'HEAD').trim();
  const dirty = Boolean(git('status', '--porcelain=v1', '--untracked-files=normal'));
  const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', runnerDirectory, ...sutApps);
  const inputs = {};
  for (const file of [...new Set(files.split('\0').filter(Boolean))].sort()) {
    if (file.split('/').some(part => excluded.test(part))) continue;
    const path = join(repo, file);
    const info = await lstat(path, { throwIfNoEntry: false });
    if (!info) continue; // A tracked file can be deleted in a dirty working tree.
    if (!info.isFile()) throw new Error(`Unsupported source input (expected regular file): ${file}`);
    inputs[file] = sha256(await readFile(path));
  }
  return { revision, dirty, inputs };
}

export function captureRuntime(playwrightVersion) {
  return {
    node: process.version,
    npm: execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim(),
    playwright: playwrightVersion,
    platform: process.platform,
    architecture: process.arch,
    osRelease: release(),
  };
}

export function controlledReportEnv(env) {
  // Environment overrides can make Playwright remove an existing report directory.
  return Object.fromEntries(Object.entries(env).filter(([key]) =>
    !/^PLAYWRIGHT_(HTML|JSON)_/.test(key) && key !== 'PW_TEST_HTML_REPORT_OPEN'));
}
