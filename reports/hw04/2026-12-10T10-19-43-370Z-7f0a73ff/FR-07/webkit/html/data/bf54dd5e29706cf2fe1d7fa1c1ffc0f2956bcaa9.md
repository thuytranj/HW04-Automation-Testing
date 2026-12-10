# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR-07/fr07-empty-and-structure.spec.ts >> 07-04 cart table renders required five column headers
- Location: specs/FR-07/fr07-empty-and-structure.spec.ts:10:3

# Error details

```
Error: Bảng giỏ hàng phải có đủ 5 cột theo đúng thứ tự SRS

expect(locator).toHaveText(expected) failed

Locator: locator('main').locator('table thead th')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
    "Sản phẩm",
-   "Đơn giá",
+   "Giá",
    "Số lượng",
    "Thành tiền",
    "Thao tác",
  ]

Call log:
  - Bảng giỏ hàng phải có đủ 5 cột theo đúng thứ tự SRS locator('main').locator('table thead th') with timeout 5000ms
  - waiting for locator('main').locator('table thead th')
    14 × locator resolved to 5 elements

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "EShop" [ref=e5]:
      - /url: /
    - navigation [ref=e6]:
      - link "Giỏ hàng" [ref=e7]:
        - /url: /cart
      - link "Đăng nhập" [ref=e8]:
        - /url: /login
      - link "Đăng ký" [ref=e9]:
        - /url: /register
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Giỏ Hàng" [level=2] [ref=e12]
      - table [ref=e13]:
        - rowgroup [ref=e14]:
          - row [ref=e15]:
            - columnheader "Sản phẩm" [ref=e16]
            - columnheader "Giá" [ref=e17]
            - columnheader "Số lượng" [ref=e18]
            - columnheader "Thành tiền" [ref=e19]
            - columnheader "Thao tác" [ref=e20]
        - rowgroup [ref=e21]:
          - row [ref=e22]:
            - cell "Bàn phím cơ Keychron Q1" [ref=e23]
            - cell "4.000.000 ₫" [ref=e24]
            - cell "1" [ref=e25]
            - cell "4.000.000 ₫" [ref=e26]
            - cell [ref=e27]:
              - button "Xóa" [ref=e28] [cursor=pointer]
      - generic [ref=e29]:
        - generic [ref=e30]:
          - text: "Tổng tạm tính:"
          - generic [ref=e31]: 4.000.000 ₫
        - generic [ref=e32]:
          - link "← Mua tiếp" [ref=e33]:
            - /url: /
          - button "Tiến hành thanh toán" [ref=e34] [cursor=pointer]
  - contentinfo [ref=e35]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  1  | import { expect, test } from '../../fixtures/test';
  2  | import { addProductFromHome, cartUi, openCartViaNavbar, structureCases } from '../../fixtures/fr07';
  3  | 
  4  | function dataValue<T>(value: T | undefined, field: string): T {
  5  |   if (value === undefined) throw new Error(`Missing FR-07 data: ${field}`);
  6  |   return value;
  7  | }
  8  | 
  9  | for (const { id, title, oracleRef, inputs, expected } of structureCases) {
  10 |   test(`${id} ${title}`, async ({ page, sut }, testInfo) => {
  11 |     testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
  12 |     await page.goto(new URL(inputs.startPath, sut.web).href);
  13 |     const ui = cartUi(page);
  14 | 
  15 |     if (id === '07-01') {
  16 |       await ui.cartHeading.first().waitFor({ state: 'visible' });
  17 |       await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
  18 |       await expect(ui.cartRows, 'Giỏ hàng trống không có dòng sản phẩm').toHaveCount(
  19 |         dataValue(expected.rowCount, 'rowCount'),
  20 |       );
  21 |       const pattern = new RegExp(dataValue(expected.emptyCartPattern, 'emptyCartPattern'), 'i');
  22 |       await expect(ui.main, 'Giỏ hàng trống phải hiển thị thông báo rõ ràng').toContainText(pattern);
  23 |       return;
  24 |     }
  25 | 
  26 |     if (id === '07-02') {
  27 |       await ui.cartHeading.first().waitFor({ state: 'visible' });
  28 |       await expect(ui.emptyStateContainer.first()).toBeVisible();
  29 |       await expect(
  30 |         ui.emptyStateIllustrations.first(),
  31 |         'Giỏ hàng trống phải có hình minh họa hoặc icon hiển thị trong vùng empty state',
  32 |       ).toBeVisible();
  33 |       return;
  34 |     }
  35 | 
  36 |     if (id === '07-03') {
  37 |       await ui.cartHeading.first().waitFor({ state: 'visible' });
  38 |       const link = ui.continueLinkByLabel(dataValue(inputs.continueLabel, 'continueLabel'));
  39 |       await expect(link).toBeVisible();
  40 |       await link.click();
  41 |       await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
  42 |       await ui.productCards.first().waitFor({ state: 'visible' });
  43 |       expect(await ui.productCards.count()).toBeGreaterThanOrEqual(
  44 |         dataValue(expected.minProductCards, 'minProductCards'),
  45 |       );
  46 |       return;
  47 |     }
  48 | 
  49 |     if (id === '07-04') {
  50 |       for (const productKey of dataValue(inputs.products, 'products')) {
  51 |         await addProductFromHome(page, productKey);
  52 |       }
  53 |       await openCartViaNavbar(page);
  54 |       await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
> 55 |       await expect(ui.cartHeaders, 'Bảng giỏ hàng phải có đủ 5 cột theo đúng thứ tự SRS').toHaveText(
     |                                                                                           ^ Error: Bảng giỏ hàng phải có đủ 5 cột theo đúng thứ tự SRS
  56 |         dataValue(expected.headers, 'headers'),
  57 |       );
  58 |       return;
  59 |     }
  60 | 
  61 |     if (id === '07-18') {
  62 |       await openCartViaNavbar(page);
  63 |       await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
  64 |       await expect(
  65 |         ui.breadcrumb.first(),
  66 |         'Trang Giỏ hàng phải có breadcrumb điều hướng trong nội dung trang',
  67 |       ).toBeVisible({ visible: dataValue(expected.breadcrumbVisible, 'breadcrumbVisible') });
  68 |       return;
  69 |     }
  70 | 
  71 |     throw new Error(`Unknown FR-07 structure case: ${id}`);
  72 |   });
  73 | }
  74 | 
```