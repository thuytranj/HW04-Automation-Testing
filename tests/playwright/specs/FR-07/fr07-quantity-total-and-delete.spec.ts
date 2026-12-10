import { expect, test } from '../../fixtures/test';
import {
  addProductFromHome,
  cartUi,
  fr07Fixtures,
  openCartViaNavbar,
  quantityTotalDeleteCases,
} from '../../fixtures/fr07';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-07 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of quantityTotalDeleteCases) {
  test(`${id} ${title}`, async ({ page, sut }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
    await page.goto(new URL(inputs.startPath, sut.web).href);
    const ui = cartUi(page);

    for (const productKey of dataValue(inputs.products, 'products')) {
      await addProductFromHome(page, productKey);
    }
    await openCartViaNavbar(page);

    if (id === '07-09') {
      const targetName = fr07Fixtures.products[dataValue(inputs.targetProduct, 'targetProduct')].name;
      const targetRow = ui.cartRowsByProduct(targetName).first();
      const plusBtn = targetRow.getByRole('button', {
        name: dataValue(inputs.incrementLabel, 'incrementLabel'),
        exact: true,
      });
      await expect(plusBtn, `Dòng ${targetName} phải có nút + để tăng số lượng`).toBeVisible({
        visible: dataValue(expected.incrementVisible, 'incrementVisible'),
      });
      await plusBtn.click();
      for (const rowSpec of dataValue(expected.rows, 'rows')) {
        const productName = fr07Fixtures.products[rowSpec.product].name;
        const row = ui.cartRowsByProduct(productName);
        await expect.soft(row).toHaveCount(1);
        if ((await row.count()) === 1) {
          const cells = row.first().locator('td');
          await expect.soft(cells.nth(2), `Số lượng của ${productName}`).toHaveText(String(rowSpec.quantity));
          await expect.soft(cells.nth(3), `Thành tiền của ${productName}`).toHaveText(rowSpec.subtotal);
        }
      }
      await expect
        .soft(ui.cartTotalArea, `Tổng tiền sau khi tăng phải là ${dataValue(expected.totalAmount, 'totalAmount')}`)
        .toContainText(dataValue(expected.totalAmount, 'totalAmount'));
      return;
    }

    if (id === '07-12') {
      const targetName = fr07Fixtures.products[dataValue(inputs.targetProduct, 'targetProduct')].name;
      const targetRow = ui.cartRowsByProduct(targetName).first();
      const deleteBtn = targetRow.getByRole('button', {
        name: dataValue(inputs.deleteLabel, 'deleteLabel'),
        exact: true,
      });
      let nativeDialogSeen = false;
      page.on('dialog', async dialog => {
        nativeDialogSeen = true;
        await dialog.dismiss();
      });
      await deleteBtn.click();
      const domDialogVisible = await ui.domDialog.first().isVisible().catch(() => false);
      if (domDialogVisible) {
        const cancelBtn = ui.domDialog.first().getByRole('button', { name: /hủy|cancel|đóng/i }).first();
        if (await cancelBtn.isVisible().catch(() => false)) {
          await cancelBtn.click();
        }
      }
      const dialogObserved = nativeDialogSeen || domDialogVisible;
      expect
        .soft(dialogObserved, 'Phải xuất hiện dialog xác nhận trước khi xóa sản phẩm khỏi giỏ')
        .toBe(dataValue(expected.confirmationRequired, 'confirmationRequired'));
      await expect
        .soft(ui.cartRows, 'Khi chưa xác nhận hoặc chọn hủy, các dòng trong giỏ phải được giữ nguyên')
        .toHaveCount(dataValue(expected.rowCount, 'rowCount'));
      for (const rowSpec of dataValue(expected.rows, 'rows')) {
        const productName = fr07Fixtures.products[rowSpec.product].name;
        await expect
          .soft(ui.cartRowsByProduct(productName), `Sản phẩm ${productName} vẫn phải còn trong giỏ`)
          .toHaveCount(1);
      }
      await expect
        .soft(ui.cartTotalArea, `Tổng tiền giữ nguyên ${dataValue(expected.totalAmount, 'totalAmount')}`)
        .toContainText(dataValue(expected.totalAmount, 'totalAmount'));
      return;
    }

    if (id === '07-15') {
      await expect
        .soft(ui.cartTotalArea, `Nhãn tổng tiền phải chính xác là "${dataValue(expected.totalLabel, 'totalLabel')}"`)
        .toContainText(dataValue(expected.totalLabel, 'totalLabel'));
      await expect
        .soft(ui.cartTotalArea, `Tổng tiền của hai sản phẩm phải là ${dataValue(expected.totalAmount, 'totalAmount')}`)
        .toContainText(dataValue(expected.totalAmount, 'totalAmount'));
      return;
    }

    if (id === '07-16') {
      const continueAction = ui.continueActionByLabel(dataValue(inputs.continueLabel, 'continueLabel'));
      await expect(continueAction, 'Giỏ có hàng phải có nút/link "Tiếp tục mua sắm"').toBeVisible();
      await continueAction.click();
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await ui.productCards.first().waitFor({ state: 'visible' });
      expect(await ui.productCards.count()).toBeGreaterThanOrEqual(
        dataValue(expected.minProductCards, 'minProductCards'),
      );
      return;
    }

    throw new Error(`Unknown FR-07 quantity/total/delete case: ${id}`);
  });
}
