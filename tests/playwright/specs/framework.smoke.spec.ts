import { test, expect } from '../fixtures/test';
import project from '../data/project.json';

for (const [feature, { surface, smokePath, smokeRole, smokeName }] of Object.entries(project.features)) {
  test(`${feature} framework smoke: isolated SUT and browser render`, async ({ page, browser, sut, api, fixtureNamespace }, testInfo) => {
    const ready = await api.get('categories');
    await expect(ready).toBeOK();

    const response = await page.goto(new URL(smokePath, sut[surface as 'web' | 'admin']).href, { waitUntil: 'domcontentloaded' });
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole(smokeRole as 'link' | 'heading', { name: smokeName, exact: true })).toBeVisible();
    const locale = await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().locale);
    expect(locale).toBe(project.locale);

    await testInfo.attach('smoke-environment', {
      body: JSON.stringify({ browserVersion: browser.version(), locale, fixtureNamespace }, null, 2),
      contentType: 'application/json',
    });
  });
}
