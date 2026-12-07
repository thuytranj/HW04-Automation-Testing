import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
