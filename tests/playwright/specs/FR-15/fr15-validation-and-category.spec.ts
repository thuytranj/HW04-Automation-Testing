import {
  adminUi,
  expect,
  observeProductPostSubmission,
  parseStrictPrice,
  test,
  validationAndCategoryCases,
} from '../../fixtures/fr15';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-15 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of validationAndCategoryCases) {
  test(`${id} ${title}`, async ({ page, sut, fr15 }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });

    await fr15.loginAndOpenProducts(page);
    const ui = adminUi(page);

    const name = inputs.name !== undefined ? inputs.name : `${fr15.marker}-${id}`;
    const price = dataValue(inputs.price, 'price');
    const imageUrl = fr15.imageUrlFor(id);
    const description = dataValue(inputs.description, 'description');
    const categoryKey = dataValue(inputs.categoryKey, 'categoryKey');
    const categoryId = fr15.categoryIdFor(categoryKey);

    await ui.nameInput.fill(name);
    await ui.priceInput.fill(price);
    await ui.imageUrlInput.fill(imageUrl);
    await ui.descriptionInput.fill(description);
    await ui.categorySelect.selectOption(String(categoryId));

    if (id === '15-04') {
      const observed = await observeProductPostSubmission(page, ui.nameInput, ui.submitBtn, `${sut.api}/products`);
      expect.soft(observed.valueMissing, 'Ô tên trống phải kích hoạt validity.valueMissing').toBe(
        dataValue(expected.valueMissing, 'valueMissing'),
      );
      expect.soft(observed.invalidEvent, 'Ô tên trống phải phát sự kiện invalid').toBe(
        dataValue(expected.invalidEvent, 'invalidEvent'),
      );
      expect.soft(observed.requestCount, 'Không được gửi POST /api/products khi tên trống').toBe(
        dataValue(expected.requestCount, 'requestCount'),
      );
      const owned = await fr15.listOwnedProducts();
      expect.soft(owned, 'Không được tạo bản ghi nào khi tên trống').toHaveLength(
        dataValue(expected.persistedCount, 'persistedCount'),
      );
      return;
    }

    if (id === '15-07' || id === '15-08' || id === '15-09') {
      const observed = await observeProductPostSubmission(page, ui.priceInput, ui.submitBtn, `${sut.api}/products`);
      const rejectedByClient = observed.invalidEvent && observed.requestCount === 0;
      const rejectedByServer = observed.responseStatus !== null && observed.responseStatus >= 400;
      expect.soft(
        rejectedByClient || rejectedByServer,
        `Giá không hợp lệ (${JSON.stringify(price)}) phải bị từ chối ở client hoặc backend (invalid=${observed.invalidEvent}, POST=${observed.requestCount}, status=${observed.responseStatus})`,
      ).toBe(true);

      const owned = await fr15.listOwnedProducts();
      expect.soft(
        owned,
        `Không được lưu bản ghi nào với giá không hợp lệ (${JSON.stringify(price)})`,
      ).toHaveLength(dataValue(expected.persistedCount, 'persistedCount'));
      return;
    }

    if (id === '15-10' || id === '15-11') {
      const postPromise = page.waitForResponse(
        res => res.url() === `${sut.api}/products` && res.request().method() === 'POST',
      );
      await ui.submitBtn.click();
      const postRes = await postPromise;
      expect(postRes.status()).toBe(200);

      await fr15.reloadAndOpenProducts(page);
      const row = ui.rowByImageUrl(imageUrl);
      await expect(row, 'Sản phẩm hợp lệ phải tồn tại sau khi reload').toHaveCount(
        dataValue(expected.persistedCount, 'persistedCount'),
      );
      await row.getByRole('button', { name: 'Sửa', exact: true }).click();
      await expect(ui.nameInput).toHaveValue(name);
      await expect(ui.priceInput).toHaveValue(price);
      await expect(ui.categorySelect).toHaveValue(String(categoryId));

      const owned = await fr15.listOwnedProducts();
      expect(owned).toHaveLength(dataValue(expected.persistedCount, 'persistedCount'));
      const readback = await fr15.getProductById(owned[0].id);
      expect(readback.name).toBe(name);
      expect(parseStrictPrice(readback.price)).toBe(dataValue(expected.price, 'price'));
      expect(readback.category_id).toBe(categoryId);
      return;
    }

    throw new Error(`Unknown FR-15 validation-and-category case: ${id}`);
  });
}
