import { expect, test } from '../../fixtures/test';
import {
  addAndMergeCases,
  addProductFromHome,
  cartUi,
  fr07Fixtures,
  openCartViaNavbar,
} from '../../fixtures/fr07';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-07 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of addAndMergeCases) {
  test(`${id} ${title}`, async ({ page, sut }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
    await page.goto(new URL(inputs.startPath, sut.web).href);
    const ui = cartUi(page);

    for (const productKey of dataValue(inputs.products, 'products')) {
      await addProductFromHome(page, productKey);
    }

    if (id === '07-17') {
      const badgeCount = dataValue(expected.badgeCount, 'badgeCount');
      const exactBadgePattern = new RegExp(`(?:^|\\D)${badgeCount}(?:\\D|$)`);
      await expect(
        ui.navCartLink,
        `Link Giỏ hàng trên navbar phải hiển thị chính xác badge số lượng ${badgeCount}`,
      ).toHaveText(exactBadgePattern);
      return;
    }

    await openCartViaNavbar(page);
    await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);

    const expectedRowCount = dataValue(expected.rowCount, 'rowCount');
    await expect.soft(ui.cartRows, `Tổng số dòng trong giỏ hàng phải là ${expectedRowCount}`).toHaveCount(
      expectedRowCount,
    );

    for (const rowSpec of dataValue(expected.rows, 'rows')) {
      const productName = fr07Fixtures.products[rowSpec.product].name;
      const matchingRows = ui.cartRowsByProduct(productName);
      await expect.soft(matchingRows, `Sản phẩm ${productName} phải gộp thành đúng 1 dòng`).toHaveCount(1);
      if ((await matchingRows.count()) === 1) {
        const cells = matchingRows.first().locator('td');
        await expect.soft(cells.nth(1), `Đơn giá của ${productName}`).toHaveText(rowSpec.unitPrice);
        await expect.soft(cells.nth(2), `Số lượng của ${productName}`).toHaveText(String(rowSpec.quantity));
        await expect.soft(cells.nth(3), `Thành tiền của ${productName}`).toHaveText(rowSpec.subtotal);
      }
    }

    if (expected.totalAmount !== undefined) {
      await expect
        .soft(ui.cartTotalArea, `Tổng tiền giỏ hàng phải hiển thị ${expected.totalAmount}`)
        .toContainText(expected.totalAmount);
    }
  });
}
