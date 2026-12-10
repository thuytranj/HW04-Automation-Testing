import type { Page } from '@playwright/test';
import rawData from '../data/fr07.json';

export type ProductKey = keyof typeof rawData.fixtures.products;

export type ExpectedCartRow = {
  product: ProductKey;
  quantity: number;
  unitPrice: string;
  subtotal: string;
};

export type Fr07Case = {
  id: string;
  slice: string;
  title: string;
  oracleRef: string[];
  inputs: {
    startPath: string;
    products?: ProductKey[];
    continueLabel?: string;
    navigateVia?: string;
    targetProduct?: ProductKey;
    incrementLabel?: string;
    deleteLabel?: string;
  };
  expected: {
    path?: string;
    rowCount?: number;
    emptyCartPattern?: string;
    minIllustrationCount?: number;
    minProductCards?: number;
    headers?: string[];
    breadcrumbVisible?: boolean;
    rows?: ExpectedCartRow[];
    totalAmount?: string;
    badgeCount?: string;
    incrementVisible?: boolean;
    confirmationRequired?: boolean;
    totalLabel?: string;
  };
};

type Fr07Dataset = {
  feature: string;
  locale: string;
  fixtures: typeof rawData.fixtures;
  cases: Fr07Case[];
};

const dataset = rawData as Fr07Dataset;

function assertUniqueCases(cases: Fr07Case[]): Fr07Case[] {
  const seen = new Set<string>();
  for (const item of cases) {
    if (!item.id || !item.slice || !item.title || !item.oracleRef?.length) {
      throw new Error(`Invalid FR-07 case metadata: ${JSON.stringify(item)}`);
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate FR-07 case ID: ${item.id}`);
    }
    seen.add(item.id);
  }
  return cases;
}

export const fr07Cases = assertUniqueCases(dataset.cases);
export const fr07Fixtures = dataset.fixtures;
export const structureCases = fr07Cases.filter(item => item.slice === 'empty-and-structure');
export const addAndMergeCases = fr07Cases.filter(item => item.slice === 'add-and-merge');
export const quantityTotalDeleteCases = fr07Cases.filter(item => item.slice === 'quantity-total-and-delete');

export function cartUi(page: Page) {
  const main = page.locator('main');
  return {
    main,
    navCartLink: page.locator('header nav a[href="/cart"]'),
    productCards: main.locator('.grid > div'),
    productCard: (name: string) =>
      main.locator('.grid > div').filter({ has: page.getByRole('heading', { name, exact: true }) }),
    cartHeading: main.locator('h1, h2').filter({ hasText: /giỏ hàng/i }),
    emptyStateContainer: main
      .locator('div')
      .filter({ has: page.getByRole('heading', { name: /giỏ hàng.*trống|trống/i }) }),
    emptyStateIllustrations: main
      .locator('div')
      .filter({ has: page.getByRole('heading', { name: /giỏ hàng.*trống|trống/i }) })
      .locator('img, svg'),
    cartHeaders: main.locator('table thead th'),
    cartRows: main.locator('table tbody tr'),
    cartRowsByProduct: (name: string) =>
      main.locator('table tbody tr').filter({ has: page.getByRole('cell', { name, exact: true }) }),
    cartTotalArea: main.locator('.text-xl'),
    domDialog: page.locator('[role="dialog"], [role="alertdialog"], .modal'),
    continueLinkByLabel: (label: string) => main.getByRole('link', { name: label, exact: true }),
    continueActionByLabel: (label: string) =>
      main.getByRole('link', { name: label, exact: true }).or(main.getByRole('button', { name: label, exact: true })),
    breadcrumb: main
      .locator('nav[aria-label*="breadcrumb" i], [class*="breadcrumb" i], [data-testid*="breadcrumb" i], ol.breadcrumb')
      .or(
        main
          .locator('nav, ol, div, p')
          .filter({ has: page.getByRole('link', { name: /trang chủ|home/i }) })
          .filter({ hasText: /giỏ hàng/i }),
      ),
  };
}

export async function addProductFromHome(page: Page, productKey: ProductKey): Promise<void> {
  const product = fr07Fixtures.products[productKey];
  const card = cartUi(page).productCard(product.name);
  await card.waitFor({ state: 'visible' });
  await card.getByRole('button', { name: 'Thêm vào giỏ', exact: true }).click();
}

export async function openCartViaNavbar(page: Page): Promise<void> {
  const ui = cartUi(page);
  await ui.navCartLink.click();
  await page.waitForURL(/\/cart$/);
  await ui.cartHeading.first().waitFor({ state: 'visible' });
}
