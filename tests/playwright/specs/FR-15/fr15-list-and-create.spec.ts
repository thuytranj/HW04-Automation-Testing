import {
  adminUi,
  buildAsciiName,
  expect,
  listAndCreateCases,
  parseStrictPrice,
  test,
  type OwnedProduct,
} from '../../fixtures/fr15';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-15 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of listAndCreateCases) {
  test(`${id} ${title}`, async ({ page, sut, fr15 }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });

    const setupMap = new Map<string, OwnedProduct>();
    for (const key of inputs.setupProducts ?? []) {
      setupMap.set(key, await fr15.createOwnedProduct(key));
    }

    await fr15.loginAndOpenProducts(page);
    const ui = adminUi(page);

    if (id === '15-01') {
      const expectedCount = dataValue(expected.rowCountPerProduct, 'rowCountPerProduct');
      for (const prod of setupMap.values()) {
        const rows = ui.rowByName(prod.name);
        await expect(rows, `Sản phẩm ${prod.name} phải xuất hiện đúng ${expectedCount} dòng`).toHaveCount(expectedCount);
        await expect(rows.first().locator('td').nth(2)).toContainText(String(prod.price));
      }
      return;
    }

    if (id === '15-02') {
      const target = setupMap.get(dataValue(inputs.targetProduct, 'targetProduct'));
      if (!target) throw new Error('Missing setup target product for 15-02');
      const row = ui.rowByName(target.name);
      await expect(row).toHaveCount(1);
      await row.getByRole('button', { name: 'Sửa', exact: true }).click();
      await expect(ui.formHeading).toHaveText(dataValue(expected.editFormHeading, 'editFormHeading'));
      await expect(ui.nameInput).toHaveValue(target.name);
      await expect(ui.priceInput).toHaveValue(String(target.price));
      await expect(ui.descriptionInput).toHaveValue(target.description ?? '');
      await expect(ui.categorySelect).toHaveValue(String(target.category_id));
      return;
    }

    if (id === '15-03' || id === '15-05') {
      const name =
        id === '15-05'
          ? buildAsciiName(fr15.marker, dataValue(inputs.nameLength, 'nameLength'))
          : `${fr15.marker}-create-03`;
      const imageUrl = fr15.imageUrlFor(id);
      const price = dataValue(inputs.price, 'price');
      const description = dataValue(inputs.description, 'description');
      const categoryId = String(fr15.categoryIdFor(dataValue(inputs.categoryKey, 'categoryKey')));

      await ui.nameInput.fill(name);
      await ui.priceInput.fill(price);
      await ui.imageUrlInput.fill(imageUrl);
      await ui.descriptionInput.fill(description);
      await ui.categorySelect.selectOption(categoryId);

      const postPromise = page.waitForResponse(
        res => res.url() === `${sut.api}/products` && res.request().method() === 'POST',
      );
      await ui.submitBtn.click();
      const postRes = await postPromise;
      expect(postRes.status()).toBe(200);

      await fr15.reloadAndOpenProducts(page);
      const row = ui.rowByImageUrl(imageUrl);
      await expect(row, 'Sản phẩm mới phải tồn tại sau khi reload').toHaveCount(
        dataValue(expected.persistedCount, 'persistedCount'),
      );
      await row.getByRole('button', { name: 'Sửa', exact: true }).click();
      await expect(ui.nameInput).toHaveValue(name);
      await expect(ui.priceInput).toHaveValue(price);
      await expect(ui.descriptionInput).toHaveValue(description);
      await expect(ui.categorySelect).toHaveValue(categoryId);

      const owned = await fr15.listOwnedProducts();
      expect(owned).toHaveLength(1);
      const readback = await fr15.getProductById(owned[0].id);
      expect(readback.name).toBe(name);
      if (expected.nameLength !== undefined) {
        expect(readback.name.length).toBe(expected.nameLength);
      }
      expect(parseStrictPrice(readback.price)).toBe(dataValue(expected.price, 'price'));
      return;
    }

    if (id === '15-06') {
      const baseName = buildAsciiName(fr15.marker, dataValue(inputs.baseLength, 'baseLength'));
      const extraChar = dataValue(inputs.extraChar, 'extraChar');
      const imageUrl = fr15.imageUrlFor(id);

      await ui.nameInput.fill(baseName);
      await ui.nameInput.focus();
      await ui.nameInput.pressSequentially(extraChar);
      const enteredName = await ui.nameInput.inputValue();

      if (enteredName.length <= dataValue(expected.maxAllowedLength, 'maxAllowedLength')) {
        expect(enteredName.length).toBe(expected.maxAllowedLength);
        return;
      }

      await ui.priceInput.fill(dataValue(inputs.price, 'price'));
      await ui.imageUrlInput.fill(imageUrl);
      await ui.descriptionInput.fill(dataValue(inputs.description, 'description'));
      await ui.categorySelect.selectOption(
        String(fr15.categoryIdFor(dataValue(inputs.categoryKey, 'categoryKey'))),
      );

      let postAttempted = false;
      page.on('response', res => {
        if (res.url() === `${sut.api}/products` && res.request().method() === 'POST') {
          postAttempted = true;
        }
      });
      await ui.submitBtn.click();
      await page.waitForLoadState('networkidle');

      const owned = await fr15.listOwnedProducts();
      const overLimit = owned.filter(p => p.name.length > dataValue(expected.maxAllowedLength, 'maxAllowedLength'));
      expect(
        overLimit,
        `Hệ thống không được lưu tên dài ${enteredName.length} ký tự (> 255); POST=${postAttempted}`,
      ).toHaveLength(0);
      return;
    }

    throw new Error(`Unknown FR-15 list-and-create case: ${id}`);
  });
}
