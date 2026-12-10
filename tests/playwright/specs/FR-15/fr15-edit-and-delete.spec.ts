import {
  adminUi,
  editAndDeleteCases,
  expect,
  observeProductSubmission,
  parseStrictPrice,
  test,
  type OwnedProduct,
} from '../../fixtures/fr15';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-15 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of editAndDeleteCases) {
  test(`${id} ${title}`, async ({ page, sut, fr15 }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });

    const setupMap = new Map<string, OwnedProduct>();
    for (const key of inputs.setupProducts ?? []) {
      setupMap.set(key, await fr15.createOwnedProduct(key));
    }

    await fr15.loginAndOpenProducts(page);
    const ui = adminUi(page);

    const target = setupMap.get(dataValue(inputs.targetProduct, 'targetProduct'));
    if (!target) throw new Error(`Missing target product for ${id}`);
    const targetImageUrl = target.imageUrl ?? fr15.imageUrlFor(target.key ?? 'P');

    if (id === '15-12') {
      const targetRow = ui.rowByImageUrl(targetImageUrl);
      await expect(targetRow).toHaveCount(1);
      await targetRow.getByRole('button', { name: 'Sửa', exact: true }).click();

      const updatedName = `${target.name}-${dataValue(inputs.updatedSuffix, 'updatedSuffix')}`;
      const updatedPrice = dataValue(inputs.price, 'price');
      const updatedDesc = dataValue(inputs.description, 'description');
      const updatedCatId = fr15.categoryIdFor(dataValue(inputs.categoryKey, 'categoryKey'));

      await ui.nameInput.fill(updatedName);
      await ui.priceInput.fill(updatedPrice);
      await ui.descriptionInput.fill(updatedDesc);
      await ui.categorySelect.selectOption(String(updatedCatId));

      const observed = await observeProductSubmission(
        page,
        ui.nameInput,
        ui.submitBtn,
        `${sut.api}/products/${target.id}`,
        'PUT',
      );
      expect(observed.responseStatus).toBe(200);
      await expect(ui.formHeading).toHaveText(dataValue(expected.formHeadingAfterSave, 'formHeadingAfterSave'));

      // 1. Check UI immediately after save (before reload)
      const rowBeforeReload = ui.rowByImageUrl(targetImageUrl);
      await expect.soft(rowBeforeReload.locator('td').nth(1), 'Tên sản phẩm P trên UI ngay sau lưu').toHaveText(
        updatedName,
      );
      await expect.soft(rowBeforeReload.locator('td').nth(2), 'Giá sản phẩm P trên UI ngay sau lưu').toContainText(
        updatedPrice,
      );

      // 2. Check UI & form after reload + API readback
      await fr15.reloadAndOpenProducts(page);
      const rowAfterReload = ui.rowByImageUrl(targetImageUrl);
      await expect.soft(rowAfterReload).toHaveCount(1);
      await expect.soft(rowAfterReload.locator('td').nth(1)).toHaveText(updatedName);
      await expect.soft(rowAfterReload.locator('td').nth(2)).toContainText(updatedPrice);
      await rowAfterReload.getByRole('button', { name: 'Sửa', exact: true }).click();
      await expect.soft(ui.nameInput).toHaveValue(updatedName);
      await expect.soft(ui.priceInput).toHaveValue(updatedPrice);
      await expect.soft(ui.descriptionInput).toHaveValue(updatedDesc);
      await expect.soft(ui.categorySelect).toHaveValue(String(updatedCatId));

      const readback = await fr15.getProductById(target.id);
      expect.soft(readback.name).toBe(updatedName);
      expect.soft(parseStrictPrice(readback.price)).toBe(dataValue(expected.price, 'price'));
      expect.soft(readback.category_id).toBe(updatedCatId);
      return;
    }

    if (id === '15-13') {
      const nonTarget = setupMap.get(dataValue(inputs.nonTargetProduct, 'nonTargetProduct'));
      if (!nonTarget) throw new Error('Missing non-target product Q for 15-13');
      const nonTargetImageUrl = nonTarget.imageUrl ?? fr15.imageUrlFor('Q');

      await ui.rowByImageUrl(targetImageUrl).getByRole('button', { name: 'Sửa', exact: true }).click();
      const updatedName = `${target.name}-${dataValue(inputs.updatedSuffix, 'updatedSuffix')}`;
      await ui.nameInput.fill(updatedName);

      const observed = await observeProductSubmission(
        page,
        ui.nameInput,
        ui.submitBtn,
        `${sut.api}/products/${target.id}`,
        'PUT',
      );
      expect(observed.responseStatus).toBe(200);
      await expect(ui.formHeading).toHaveText(dataValue(expected.formHeadingAfterSave, 'formHeadingAfterSave'));

      // 1. Non-target Q must remain unchanged on UI immediately after save (before reload)
      const qBeforeReload = ui.rowByImageUrl(nonTargetImageUrl);
      await expect.soft(qBeforeReload, 'Dòng Q phải tìm thấy qua imageUrl ổn định trước reload').toHaveCount(1);
      await expect
        .soft(qBeforeReload.locator('td').nth(1), 'Tên sản phẩm ngoài đích Q không được bị đổi trước reload')
        .toHaveText(nonTarget.name);
      await expect.soft(qBeforeReload.locator('td').nth(2)).toContainText(String(nonTarget.price));

      // 2. Non-target Q after reload + API readback
      await fr15.reloadAndOpenProducts(page);
      const qAfterReload = ui.rowByImageUrl(nonTargetImageUrl);
      await expect.soft(qAfterReload).toHaveCount(1);
      await expect.soft(qAfterReload.locator('td').nth(1)).toHaveText(nonTarget.name);
      await expect.soft(qAfterReload.locator('td').nth(2)).toContainText(String(nonTarget.price));

      const readbackQ = await fr15.getProductById(nonTarget.id);
      expect.soft(readbackQ.name).toBe(nonTarget.name);
      expect.soft(parseStrictPrice(readbackQ.price)).toBe(parseStrictPrice(nonTarget.price));
      return;
    }

    if (id === '15-14') {
      await ui.rowByImageUrl(targetImageUrl).getByRole('button', { name: 'Sửa', exact: true }).click();
      await ui.priceInput.fill(dataValue(inputs.price, 'price'));

      const observed = await observeProductSubmission(
        page,
        ui.priceInput,
        ui.submitBtn,
        `${sut.api}/products/${target.id}`,
        'PUT',
      );
      const rejectedByClient = observed.invalidEvent && observed.requestCount === 0;
      const rejectedByServer = observed.responseStatus !== null && observed.responseStatus >= 400;
      expect.soft(
        rejectedByClient || rejectedByServer,
        `Sửa giá sản phẩm về 0 phải bị từ chối ở client hoặc backend (invalid=${observed.invalidEvent}, PUT=${observed.requestCount}, status=${observed.responseStatus})`,
      ).toBe(true);

      const readback = await fr15.getProductById(target.id);
      expect
        .soft(parseStrictPrice(readback.price), 'Giá gốc của P phải được giữ nguyên khi sửa giá về 0')
        .toBe(dataValue(expected.price, 'price'));
      return;
    }

    if (id === '15-15') {
      const nonTarget = setupMap.get(dataValue(inputs.nonTargetProduct, 'nonTargetProduct'));
      if (!nonTarget) throw new Error('Missing non-target product Q for 15-15');
      const nonTargetImageUrl = nonTarget.imageUrl ?? fr15.imageUrlFor('Q');

      const targetRow = ui.rowByImageUrl(targetImageUrl);
      await expect(targetRow).toHaveCount(1);

      const onDialog = async (dialog: { accept: () => Promise<void> }) => {
        await dialog.accept();
      };
      page.on('dialog', onDialog);
      try {
        const deletePromise = page.waitForResponse(
          res => res.url() === `${sut.api}/products/${target.id}` && res.request().method() === 'DELETE',
        );
        await targetRow.getByRole('button', { name: 'Xóa', exact: true }).click();
        const delRes = await deletePromise;
        expect(delRes.status()).toBe(200);
        await page.waitForLoadState('networkidle');
      } finally {
        page.off('dialog', onDialog);
      }

      // 1. Before reload
      await expect.soft(ui.rowByImageUrl(targetImageUrl), 'P phải biến mất sau khi xóa').toHaveCount(
        dataValue(expected.targetCount, 'targetCount'),
      );
      await expect.soft(ui.rowByImageUrl(nonTargetImageUrl), 'Q phải giữ nguyên sau khi xóa P').toHaveCount(
        dataValue(expected.nonTargetCount, 'nonTargetCount'),
      );

      // 2. After reload & API readback
      await fr15.reloadAndOpenProducts(page);
      await expect.soft(ui.rowByImageUrl(targetImageUrl)).toHaveCount(dataValue(expected.targetCount, 'targetCount'));
      await expect.soft(ui.rowByImageUrl(nonTargetImageUrl)).toHaveCount(
        dataValue(expected.nonTargetCount, 'nonTargetCount'),
      );

      const owned = await fr15.listOwnedProducts();
      expect(owned.map(p => p.id)).toEqual([nonTarget.id]);
      return;
    }

    throw new Error(`Unknown FR-15 edit-and-delete case: ${id}`);
  });
}
