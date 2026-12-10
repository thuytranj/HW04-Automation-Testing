# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR-03/fr03-otp.spec.ts >> 03-06 Cấp mã OTP sáu chữ số cho email đã đăng ký
- Location: specs/FR-03/fr03-otp.spec.ts:73:5

# Error details

```
Error: OTP demo hiển thị phải khớp 6 chữ số

expect(received).toMatch(expected)

Expected pattern: /^[0-9]{6}$/
Received string:  "7587"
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
      - heading "Quên Mật Khẩu" [level=2] [ref=e12]
      - generic [ref=e13]:
        - generic [ref=e14]: "Mã OTP của bạn là: 7587"
        - generic [ref=e15]:
          - generic [ref=e16]: Mã OTP (4 số)
          - textbox [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: Mật khẩu mới
          - textbox [ref=e20]
        - button "Đặt lại mật khẩu" [ref=e21] [cursor=pointer]
        - button "← Quay lại" [ref=e22] [cursor=pointer]
  - contentinfo [ref=e23]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  1   | import {
  2   |   expect,
  3   |   findInlineErrorAboveSubmit,
  4   |   observeEmailSubmission,
  5   |   otpCases,
  6   |   requestOtpViaUi,
  7   |   requestUi,
  8   |   resetUi,
  9   |   test,
  10  | } from '../../fixtures/fr03';
  11  | 
  12  | function dataValue<T>(value: T | undefined, field: string): T {
  13  |   if (value === undefined) throw new Error(`Missing FR-03 data: ${field}`);
  14  |   return value;
  15  | }
  16  | 
  17  | for (const { id, title, oracleRef, inputs, expected } of otpCases) {
  18  |   if (inputs.fixtureType === 'U') {
  19  |     test(`${id} ${title}`, async ({ page, sut, unregisteredUser }, testInfo) => {
  20  |       testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
  21  |       await page.goto(new URL(inputs.startPath, sut.web).href);
  22  |       const reqUi = requestUi(page);
  23  |       const resUi = resetUi(page);
  24  |       await expect(reqUi.form).toBeVisible();
  25  | 
  26  |       await reqUi.email.fill(unregisteredUser.email);
  27  |       const observed = await observeEmailSubmission(page, reqUi.email, reqUi.requestSubmit, `${sut.api}/forgot-password`);
  28  | 
  29  |       if (id === '03-05') {
  30  |         await testInfo.attach('otp-rejection-observation', {
  31  |           body: JSON.stringify({
  32  |             requestCount: observed.requestCount,
  33  |             responseStatus: observed.responseStatus,
  34  |             dialogs: observed.dialogs,
  35  |           }, null, 2),
  36  |           contentType: 'application/json',
  37  |         });
  38  |         expect.soft(observed.requestCount, 'Số POST xin OTP cho email chưa đăng ký').toBe(1);
  39  |         await expect.soft(reqUi.form, 'Form xin mã vẫn hiển thị sau khi từ chối')
  40  |           .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
  41  |         await expect.soft(resUi.form, 'Form đặt lại mật khẩu không hiển thị')
  42  |           .toBeVisible({ visible: dataValue(expected.resetFormVisible, 'resetFormVisible') });
  43  |         await expect.soft(resUi.demoOtp, 'Không hiển thị OTP demo')
  44  |           .toBeVisible({ visible: dataValue(expected.otpVisible, 'otpVisible') });
  45  |         return;
  46  |       }
  47  | 
  48  |       if (id === '03-22') {
  49  |         const inlineError = await findInlineErrorAboveSubmit(reqUi.form, reqUi.requestSubmit);
  50  |         await testInfo.attach('inline-error-observation', {
  51  |           body: JSON.stringify({
  52  |             dialogs: observed.dialogs,
  53  |             dialogMessages: observed.dialogDetails.map(d => d.message),
  54  |             inlineError,
  55  |           }, null, 2),
  56  |           contentType: 'application/json',
  57  |         });
  58  |         await expect.soft(reqUi.form, 'Form xin mã vẫn hiển thị')
  59  |           .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
  60  |         expect.soft(
  61  |           inlineError.hasInlineError,
  62  |           'Thông báo lỗi inline hiển thị trong form phía trên nút Lấy mã OTP (native alert đơn lẻ là sai khác)',
  63  |         ).toBe(dataValue(expected.inlineErrorAboveSubmit, 'inlineErrorAboveSubmit'));
  64  |         return;
  65  |       }
  66  | 
  67  |       throw new Error(`Unknown FR-03 U case: ${id}`);
  68  |     });
  69  |     continue;
  70  |   }
  71  | 
  72  |   if (inputs.fixtureType === 'A') {
  73  |     test(`${id} ${title}`, async ({ page, sut, ownedAccount }, testInfo) => {
  74  |       testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
  75  |       await page.goto(new URL(inputs.startPath, sut.web).href);
  76  |       const reqUi = requestUi(page);
  77  |       await expect(reqUi.form).toBeVisible();
  78  | 
  79  |       const { otp, submission, resetUi: resUi } = await requestOtpViaUi(page, ownedAccount.email, sut.api);
  80  | 
  81  |       if (id === '03-06') {
  82  |         await testInfo.attach('otp-format-observation', {
  83  |           body: JSON.stringify({
  84  |             accountId: ownedAccount.id,
  85  |             requestCount: submission.requestCount,
  86  |             responseStatus: submission.responseStatus,
  87  |             otpLength: otp.length,
  88  |             otpPattern: dataValue(expected.otpPattern, 'otpPattern'),
  89  |           }, null, 2),
  90  |           contentType: 'application/json',
  91  |         });
  92  |         expect(otp, 'OTP demo hiển thị phải khớp 6 chữ số')
> 93  |           .toMatch(new RegExp(dataValue(expected.otpPattern, 'otpPattern')));
      |            ^ Error: OTP demo hiển thị phải khớp 6 chữ số
  94  |         return;
  95  |       }
  96  | 
  97  |       if (id === '03-19') {
  98  |         await testInfo.attach('step2-transition-observation', {
  99  |           body: JSON.stringify({
  100 |             accountId: ownedAccount.id,
  101 |             requestCount: submission.requestCount,
  102 |             responseStatus: submission.responseStatus,
  103 |             otpPresent: otp.length > 0,
  104 |           }, null, 2),
  105 |           contentType: 'application/json',
  106 |         });
  107 |         await expect.soft(reqUi.form, 'Form xin mã bước 1 được thay thế')
  108 |           .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
  109 |         await expect.soft(resUi.form, 'Form đặt lại mật khẩu bước 2 hiển thị')
  110 |           .toBeVisible({ visible: dataValue(expected.resetFormVisible, 'resetFormVisible') });
  111 |         await expect.soft(resUi.demoOtp, 'Vùng OTP demo hiển thị')
  112 |           .toBeVisible({ visible: dataValue(expected.otpVisible, 'otpVisible') });
  113 |         expect.soft(otp.length, 'OTP demo có giá trị không rỗng').toBeGreaterThan(0);
  114 |         return;
  115 |       }
  116 | 
  117 |       if (id === '03-07') {
  118 |         const step = dataValue(expected.currentStep, 'currentStep');
  119 |         const total = dataValue(expected.totalSteps, 'totalSteps');
  120 |         const indicator = new RegExp(`(?:bước|step)\\s*${step}\\s*(?:/|trên|of|trong)\\s*${total}\\b`, 'i');
  121 |         await expect(resUi.main.getByText(indicator), 'Chỉ báo bước hiện tại và tổng số bước ở bước 2').toBeVisible();
  122 |         return;
  123 |       }
  124 | 
  125 |       if (id === '03-08') {
  126 |         await expect.soft(resUi.newPassword, 'Ô mật khẩu mới hiển thị').toBeVisible();
  127 |         await expect.soft(resUi.newPassword, 'Ô mật khẩu mới có type=password')
  128 |           .toHaveAttribute('type', dataValue(expected.newPasswordType, 'newPasswordType'));
  129 |         await expect.soft(resUi.confirmPassword, 'Ô xác nhận mật khẩu mới hiển thị').toBeVisible();
  130 |         await expect.soft(resUi.confirmPassword, 'Ô xác nhận mật khẩu mới có type=password')
  131 |           .toHaveAttribute('type', dataValue(expected.confirmPasswordType, 'confirmPasswordType'));
  132 |         return;
  133 |       }
  134 | 
  135 |       throw new Error(`Unknown FR-03 A case: ${id}`);
  136 |     });
  137 |     continue;
  138 |   }
  139 | 
  140 |   throw new Error(`Unsupported FR-03 fixtureType for ${id}: ${String(inputs.fixtureType)}`);
  141 | }
  142 | 
```