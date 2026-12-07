import { defineConfig } from '@playwright/test';
import { join } from 'node:path';
import project from './data/project.json';

type Browser = 'chromium' | 'firefox' | 'webkit';

const { HW04_MODE: mode, HW04_FEATURE: feature, HW04_BROWSER: browser,
  HW04_OUTPUT: output, HW04_STARTED_AT: startedAt, HW04_RUN_ID: runId } = process.env;

if (!output || !startedAt || !runId || (mode !== 'smoke' && mode !== 'functional') ||
  !feature || !Object.hasOwn(project.features, feature) || !browser || !project.browsers.includes(browser)) {
  throw new Error('Use npm run smoke or npm test to allocate the isolated SUT and report paths.');
}

const operator = `Run by: ${project.studentId}`;
const runKind = mode === 'smoke' ? 'Framework smoke' : 'Functional tests';
const firefoxAppData = process.env.HW04_FIREFOX_APP_DATA;

export default defineConfig({
  testDir: './specs',
  testMatch: mode === 'smoke' ? '**/framework.smoke.spec.ts' : `**/${feature}/**/*.spec.ts`,
  grep: mode === 'smoke' ? new RegExp(`${feature} framework smoke:`) : undefined,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 30_000,
  captureGitInfo: { commit: false, diff: false },
  metadata: {
    operator,
    startedAt,
    runId,
    feature,
    browser,
    runKind,
    locale: project.locale,
    sourceRevision: process.env.HW04_REVISION ?? 'unknown',
  },
  outputDir: join(output, 'test-results'),
  reporter: [
    ['line'],
    ['html', {
      open: 'never',
      outputFolder: join(output, 'html'),
      title: `${runKind} · ${feature} · ${browser} · ${operator} · ${startedAt}`,
    }],
    ['json', { outputFile: join(output, 'results.json') }],
  ],
  use: {
    locale: project.locale,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: project.browsers.map(name => ({
    name,
    use: {
      browserName: name as Browser,
      ...(name === 'firefox' && firefoxAppData && {
        launchOptions: { env: { ...process.env, CFFIXED_USER_HOME: firefoxAppData } },
      }),
    },
  })),
});
