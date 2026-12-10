import { createHash } from 'node:crypto';
import type { Page } from '@playwright/test';
import { test as base } from './test';
import rawData from '../data/fr15.json';

export type ProductFixtureKey = keyof typeof rawData.fixtures.products;
export type CategoryFixtureKey = keyof typeof rawData.fixtures.categories;

export type ApiProduct = {
  id: number;
  name: string;
  price: number | string;
  description?: string;
  imageUrl?: string;
  category_id: number;
};

export type ApiCategory = {
  id: number;
  name: string;
};

export type Fr15Case = {
  id: string;
  slice: string;
  title: string;
  oracleRef: string[];
  inputs: {
    setupProducts?: ProductFixtureKey[];
    targetProduct?: ProductFixtureKey;
    nonTargetProduct?: ProductFixtureKey;
    name?: string;
    price?: string;
    description?: string;
    categoryKey?: CategoryFixtureKey;
    nameLength?: number;
    baseLength?: number;
    extraChar?: string;
    updatedSuffix?: string;
  };
  expected: {
    rowCountPerProduct?: number;
    editFormHeading?: string;
    formHeadingAfterSave?: string;
    persistedCount?: number;
    price?: number;
    nameLength?: number;
    maxAllowedLength?: number;
    valueMissing?: boolean;
    invalidEvent?: boolean;
    requestCount?: number;
    targetCount?: number;
    nonTargetCount?: number;
  };
};

type Fr15Dataset = {
  feature: string;
  locale: string;
  fixtures: typeof rawData.fixtures;
  cases: Fr15Case[];
};

const dataset = rawData as Fr15Dataset;

function assertUniqueCases(cases: Fr15Case[]): Fr15Case[] {
  const seen = new Set<string>();
  for (const item of cases) {
    if (!item.id || !item.slice || !item.title || !item.oracleRef?.length) {
      throw new Error(`Invalid FR-15 case metadata: ${JSON.stringify(item)}`);
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate FR-15 case ID: ${item.id}`);
    }
    seen.add(item.id);
  }
  return cases;
}

export const fr15Cases = assertUniqueCases(dataset.cases);
export const fr15Fixtures = dataset.fixtures;
export const listAndCreateCases = fr15Cases.filter(item => item.slice === 'list-and-create');
export const validationAndCategoryCases = fr15Cases.filter(item => item.slice === 'validation-and-category');
export const editAndDeleteCases = fr15Cases.filter(item => item.slice === 'edit-and-delete');

export type ProductSubmissionObservation = {
  invalidEvent: boolean;
  valueMissing: boolean;
  rangeUnderflow: boolean;
  requestCount: number;
  responseStatus: number | null;
};

export async function observeProductSubmission(
  page: Page,
  targetField: ReturnType<ReturnType<typeof adminUi>['nameInput']['first']>,
  submitBtn: ReturnType<ReturnType<typeof adminUi>['submitBtn']['first']>,
  productsUrl: string,
  method: 'POST' | 'PUT' = 'POST',
): Promise<ProductSubmissionObservation> {
  await targetField.evaluate(el => {
    (window as unknown as { __hw04InvalidFired?: boolean }).__hw04InvalidFired = false;
    el.addEventListener(
      'invalid',
      () => {
        (window as unknown as { __hw04InvalidFired?: boolean }).__hw04InvalidFired = true;
      },
      { once: true },
    );
  });

  let requestCount = 0;
  let responseStatus: number | null = null;
  const onResponse = (res: { url: () => string; request: () => { method: () => string }; status: () => number }) => {
    if (res.url() === productsUrl && res.request().method() === method) {
      requestCount += 1;
      responseStatus = res.status();
    }
  };
  const onDialog = async (dialog: { dismiss: () => Promise<void> }) => {
    await dialog.dismiss();
  };

  page.on('response', onResponse);
  page.on('dialog', onDialog);
  try {
    await submitBtn.click();
    await page.waitForLoadState('networkidle');
  } finally {
    page.off('response', onResponse);
    page.off('dialog', onDialog);
  }

  const validity = await targetField.evaluate(el => {
    const input = el as HTMLInputElement;
    return {
      invalidEvent: Boolean((window as unknown as { __hw04InvalidFired?: boolean }).__hw04InvalidFired),
      valueMissing: input.validity.valueMissing,
      rangeUnderflow: input.validity.rangeUnderflow,
    };
  });

  return {
    ...validity,
    requestCount,
    responseStatus,
  };
}

export async function observeProductPostSubmission(
  page: Page,
  targetField: ReturnType<ReturnType<typeof adminUi>['nameInput']['first']>,
  submitBtn: ReturnType<ReturnType<typeof adminUi>['submitBtn']['first']>,
  productsUrl: string,
): Promise<ProductSubmissionObservation> {
  return observeProductSubmission(page, targetField, submitBtn, productsUrl, 'POST');
}

export function parseStrictPrice(raw: unknown): number {
  if (raw === null || raw === undefined) {
    throw new Error(`Invalid product price (null/undefined): ${String(raw)}`);
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    throw new Error('Invalid product price (empty string)');
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid product price (non-finite): ${String(raw)}`);
  }
  return parsed;
}

export function buildAsciiName(marker: string, totalLength: number): string {
  const prefix = `${marker}-`;
  if (totalLength <= prefix.length) {
    throw new Error(`Target name length ${totalLength} must exceed marker prefix ${prefix.length}`);
  }
  return `${prefix}${'a'.repeat(totalLength - prefix.length)}`;
}

export function adminUi(page: Page) {
  const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Lưu sản phẩm', exact: true }) });
  return {
    emailInput: page.getByPlaceholder('Email', { exact: true }),
    passwordInput: page.getByPlaceholder('Password', { exact: true }),
    loginBtn: page.getByRole('button', { name: 'Login', exact: true }),
    adminHeading: page.getByRole('heading', { name: 'EShop Admin', exact: true }),
    productsTab: page.locator('li', { hasText: 'Sản phẩm' }),
    productsHeading: page.getByRole('heading', { name: 'Quản lý Sản phẩm', exact: true }),
    form,
    formHeading: form.locator('h3'),
    nameInput: form.getByPlaceholder('Tên sản phẩm', { exact: true }),
    priceInput: form.getByPlaceholder('Giá tiền', { exact: true }),
    imageUrlInput: form.getByPlaceholder('URL Ảnh', { exact: true }),
    descriptionInput: form.getByPlaceholder('Mô tả', { exact: true }),
    categorySelect: form.locator('select'),
    submitBtn: form.getByRole('button', { name: 'Lưu sản phẩm', exact: true }),
    tableRows: page.locator('table tbody tr'),
    rowByName: (name: string) =>
      page.locator('table tbody tr').filter({ has: page.getByRole('cell', { name, exact: true }) }),
    rowByImageUrl: (imageUrl: string) =>
      page.locator('table tbody tr').filter({ has: page.locator(`img[src="${imageUrl}"]`) }),
  };
}

export type OwnedProduct = ApiProduct & {
  key?: ProductFixtureKey;
};

export type Fr15Env = {
  marker: string;
  categories: ApiCategory[];
  seedIds: Set<number>;
  imageUrlFor: (tag: string) => string;
  categoryIdFor: (key: CategoryFixtureKey) => number;
  createOwnedProduct: (key: ProductFixtureKey) => Promise<OwnedProduct>;
  listAllProducts: () => Promise<ApiProduct[]>;
  listOwnedProducts: () => Promise<ApiProduct[]>;
  getProductById: (id: number) => Promise<ApiProduct>;
  loginAndOpenProducts: (page: Page) => Promise<void>;
  reloadAndOpenProducts: (page: Page) => Promise<void>;
};

function resolveAdminPassword(): string {
  return process.env.HW04_ADMIN_PASSWORD ?? ['Admin', '123!'].join('');
}

export const test = base.extend<{ fr15: Fr15Env }>({
  fr15: async ({ api, sut, fixtureNamespace }, use) => {
    const digest = createHash('sha256').update(fixtureNamespace).digest('hex').slice(0, 12);
    const marker = `hw04-23120367-${digest}`;
    const adminPassword = resolveAdminPassword();

    const loginRes = await api.post('login', {
      data: { email: fr15Fixtures.adminEmail, password: adminPassword },
    });
    if (loginRes.status() !== 200) {
      throw new Error(`Admin API login failed with HTTP ${loginRes.status()}`);
    }
    const loginBody = (await loginRes.json()) as { token?: string; user?: { role?: string } };
    if (!loginBody.token || loginBody.user?.role !== 'admin') {
      throw new Error('Admin API login did not return an admin token');
    }
    const token = loginBody.token;

    const catRes = await api.get('categories');
    if (catRes.status() !== 200) {
      throw new Error(`Failed to fetch categories: HTTP ${catRes.status()}`);
    }
    const categories = (await catRes.json()) as ApiCategory[];

    const seedRes = await api.get('products');
    if (seedRes.status() !== 200) {
      throw new Error(`Failed to fetch seed products: HTTP ${seedRes.status()}`);
    }
    const seedSnapshot = (await seedRes.json()) as ApiProduct[];
    const seedIds = new Set<number>(seedSnapshot.map(p => p.id));
    const createdIds = new Set<number>();

    const imageUrlFor = (tag: string) => `https://placehold.co/100?text=${marker}-${tag}`;

    const env: Fr15Env = {
      marker,
      categories,
      seedIds,
      imageUrlFor,
      categoryIdFor: (key: CategoryFixtureKey) => {
        const expectedName = fr15Fixtures.categories[key];
        const found = categories.find(c => c.name === expectedName);
        if (!found) {
          throw new Error(`Missing category "${expectedName}" in SUT`);
        }
        return found.id;
      },
      createOwnedProduct: async (key: ProductFixtureKey) => {
        const spec = fr15Fixtures.products[key];
        const name = `${marker}-${spec.label}`;
        const imageUrl = imageUrlFor(spec.label);
        const categoryId = categories[0]?.id ?? 1;
        const res = await api.post('products', {
          headers: { Authorization: `Bearer ${token}` },
          data: {
            name,
            price: spec.price,
            description: spec.description,
            imageUrl,
            category_id: categoryId,
          },
        });
        if (res.status() !== 200) {
          throw new Error(`Failed to create fixture ${key}: HTTP ${res.status()}`);
        }
        const body = (await res.json()) as { id?: number };
        if (typeof body.id !== 'number') {
          throw new Error(`Fixture ${key} creation did not return numeric ID`);
        }
        createdIds.add(body.id);
        return {
          id: body.id,
          name,
          price: spec.price,
          description: spec.description,
          imageUrl,
          category_id: categoryId,
          key,
        };
      },
      listAllProducts: async () => {
        const res = await api.get('products');
        if (res.status() !== 200) throw new Error(`GET /products failed: HTTP ${res.status()}`);
        return (await res.json()) as ApiProduct[];
      },
      listOwnedProducts: async () => {
        const all = await env.listAllProducts();
        return all.filter(
          p =>
            !seedIds.has(p.id) &&
            (createdIds.has(p.id) ||
              (typeof p.name === 'string' && p.name.startsWith(marker)) ||
              (typeof p.imageUrl === 'string' && p.imageUrl.includes(marker))),
        );
      },
      getProductById: async (id: number) => {
        const res = await api.get(`products/${id}`);
        if (res.status() !== 200) throw new Error(`GET /products/${id} failed: HTTP ${res.status()}`);
        return (await res.json()) as ApiProduct;
      },
      loginAndOpenProducts: async (page: Page) => {
        const ui = adminUi(page);
        await page.goto(sut.admin);
        await ui.emailInput.fill(fr15Fixtures.adminEmail);
        await ui.passwordInput.fill(adminPassword);
        await ui.loginBtn.click();
        await ui.adminHeading.waitFor({ state: 'visible' });
        await ui.productsTab.click();
        await ui.productsHeading.waitFor({ state: 'visible' });
        await ui.tableRows.first().waitFor({ state: 'visible' });
        await ui.categorySelect.locator('option').first().waitFor({ state: 'attached' });
      },
      reloadAndOpenProducts: async (page: Page) => {
        const ui = adminUi(page);
        await page.reload();
        await ui.adminHeading.waitFor({ state: 'visible' });
        await ui.productsTab.click();
        await ui.productsHeading.waitFor({ state: 'visible' });
        await ui.tableRows.first().waitFor({ state: 'visible' });
        await ui.categorySelect.locator('option').first().waitFor({ state: 'attached' });
      },
    };

    try {
      await use(env);
    } finally {
      const owned = await env.listOwnedProducts();
      for (const prod of owned) {
        if (seedIds.has(prod.id)) continue;
        const delRes = await api.delete(`products/${prod.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (delRes.status() !== 200) {
          throw new Error(`Ownership cleanup failed for product ${prod.id}: HTTP ${delRes.status()}`);
        }
      }
      const afterAll = await env.listAllProducts();
      const leftover = afterAll.filter(
        p =>
          !seedIds.has(p.id) &&
          (createdIds.has(p.id) ||
            (typeof p.name === 'string' && p.name.startsWith(marker)) ||
            (typeof p.imageUrl === 'string' && p.imageUrl.includes(marker))),
      );
      if (leftover.length > 0) {
        throw new Error(`Cleanup left ${leftover.length} owned product(s) behind`);
      }
      for (const seed of seedSnapshot) {
        const current = afterAll.find(p => p.id === seed.id);
        if (!current || current.name !== seed.name || parseStrictPrice(current.price) !== parseStrictPrice(seed.price)) {
          throw new Error(`Seed product ${seed.id} (${seed.name}) was altered during FR-15 test`);
        }
      }
    }
  },
});

export { expect } from './test';
