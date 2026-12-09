import { expect, test } from '../../fixtures/test';
import { addProductFromHome, cartUi, openCartViaNavbar, structureCases } from '../../fixtures/fr07';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-07 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of structureCases) {
  test(`${id} ${title}`, async ({ page, sut }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
    await page.goto(new URL(inputs.startPath, sut.web).href);
    const ui = cartUi(page);

    if (id === '07-01') {
      await ui.cartHeading.first().waitFor({ state: 'visible' });
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await expect(ui.cartRows, 'Giỏ hàng trống không có dòng sản phẩm').toHaveCount(
        dataValue(expected.rowCount, 'rowCount'),
      );
      const pattern = new RegExp(dataValue(expected.emptyCartPattern, 'emptyCartPattern'), 'i');
      await expect(ui.main, 'Giỏ hàng trống phải hiển thị thông báo rõ ràng').toContainText(pattern);
      return;
    }

    if (id === '07-02') {
      await ui.cartHeading.first().waitFor({ state: 'visible' });
      await expect(ui.emptyStateContainer.first()).toBeVisible();
      await expect(
        ui.emptyStateIllustrations.first(),
        'Giỏ hàng trống phải có hình minh họa hoặc icon hiển thị trong vùng empty state',
      ).toBeVisible();
      return;
    }

    if (id === '07-03') {
      await ui.cartHeading.first().waitFor({ state: 'visible' });
      const link = ui.continueLinkByLabel(dataValue(inputs.continueLabel, 'continueLabel'));
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await ui.productCards.first().waitFor({ state: 'visible' });
      expect(await ui.productCards.count()).toBeGreaterThanOrEqual(
        dataValue(expected.minProductCards, 'minProductCards'),
      );
      return;
    }

    if (id === '07-04') {
      for (const productKey of dataValue(inputs.products, 'products')) {
        await addProductFromHome(page, productKey);
      }
      await openCartViaNavbar(page);
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await expect(ui.cartHeaders, 'Bảng giỏ hàng phải có đủ 5 cột theo đúng thứ tự SRS').toHaveText(
        dataValue(expected.headers, 'headers'),
      );
      return;
    }

    if (id === '07-18') {
      await openCartViaNavbar(page);
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await expect(
        ui.breadcrumb.first(),
        'Trang Giỏ hàng phải có breadcrumb điều hướng trong nội dung trang',
      ).toBeVisible({ visible: dataValue(expected.breadcrumbVisible, 'breadcrumbVisible') });
      return;
    }

    throw new Error(`Unknown FR-07 structure case: ${id}`);
  });
}
