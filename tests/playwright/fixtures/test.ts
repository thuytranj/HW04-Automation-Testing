import { expect, test as base, type APIRequestContext } from '@playwright/test';

type Sut = { web: string; admin: string; api: string };
type Fixtures = { sut: Sut; api: APIRequestContext; fixtureNamespace: string };

function runnerOrigin(key: string): string {
  const value = process.env[key];
  if (!value || new URL(value).hostname !== '127.0.0.1') {
    throw new Error(`Missing isolated loopback URL from runner: ${key}`);
  }
  return value;
}

export const test = base.extend<Fixtures>({
  sut: async ({}, use) => {
    await use({
      web: runnerOrigin('HW04_WEB_URL'),
      admin: runnerOrigin('HW04_ADMIN_URL'),
      api: runnerOrigin('HW04_API_URL'),
    });
  },
  api: async ({ sut, playwright }, use) => {
    const api = await playwright.request.newContext({ baseURL: `${sut.api}/` });
    try {
      await use(api);
    } finally {
      await api.dispose();
    }
  },
  fixtureNamespace: async ({}, use, testInfo) => {
    const { HW04_RUN_ID: runId, HW04_FEATURE: feature } = process.env;
    await use(`${runId}-${feature}-${testInfo.project.name}-${testInfo.testId}-${testInfo.retry}`);
  },
});

export { expect };
