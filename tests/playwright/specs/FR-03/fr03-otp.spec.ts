import {
  expect,
  findInlineErrorAboveSubmit,
  observeEmailSubmission,
  otpCases,
  requestOtpViaUi,
  requestUi,
  resetUi,
  test,
} from '../../fixtures/fr03';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-03 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of otpCases) {
  if (inputs.fixtureType === 'U') {
    test(`${id} ${title}`, async ({ page, sut, unregisteredUser }, testInfo) => {
      testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
      await page.goto(new URL(inputs.startPath, sut.web).href);
      const reqUi = requestUi(page);
      const resUi = resetUi(page);
      await expect(reqUi.form).toBeVisible();

      await reqUi.email.fill(unregisteredUser.email);
      const observed = await observeEmailSubmission(page, reqUi.email, reqUi.requestSubmit, `${sut.api}/forgot-password`);

      if (id === '03-05') {
        await testInfo.attach('otp-rejection-observation', {
          body: JSON.stringify({
            requestCount: observed.requestCount,
            responseStatus: observed.responseStatus,
            dialogs: observed.dialogs,
          }, null, 2),
          contentType: 'application/json',
        });
        expect.soft(observed.requestCount, 'Số POST xin OTP cho email chưa đăng ký').toBe(1);
        await expect.soft(reqUi.form, 'Form xin mã vẫn hiển thị sau khi từ chối')
          .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
        await expect.soft(resUi.form, 'Form đặt lại mật khẩu không hiển thị')
          .toBeVisible({ visible: dataValue(expected.resetFormVisible, 'resetFormVisible') });
        await expect.soft(resUi.demoOtp, 'Không hiển thị OTP demo')
          .toBeVisible({ visible: dataValue(expected.otpVisible, 'otpVisible') });
        return;
      }

      if (id === '03-22') {
        const inlineError = await findInlineErrorAboveSubmit(reqUi.form, reqUi.requestSubmit);
        await testInfo.attach('inline-error-observation', {
          body: JSON.stringify({
            dialogs: observed.dialogs,
            dialogMessages: observed.dialogDetails.map(d => d.message),
            inlineError,
          }, null, 2),
          contentType: 'application/json',
        });
        await expect.soft(reqUi.form, 'Form xin mã vẫn hiển thị')
          .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
        expect.soft(
          inlineError.hasInlineError,
          'Thông báo lỗi inline hiển thị trong form phía trên nút Lấy mã OTP (native alert đơn lẻ là sai khác)',
        ).toBe(dataValue(expected.inlineErrorAboveSubmit, 'inlineErrorAboveSubmit'));
        return;
      }

      throw new Error(`Unknown FR-03 U case: ${id}`);
    });
    continue;
  }

  if (inputs.fixtureType === 'A') {
    test(`${id} ${title}`, async ({ page, sut, ownedAccount }, testInfo) => {
      testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
      await page.goto(new URL(inputs.startPath, sut.web).href);
      const reqUi = requestUi(page);
      await expect(reqUi.form).toBeVisible();

      const { otp, submission, resetUi: resUi } = await requestOtpViaUi(page, ownedAccount.email, sut.api);

      if (id === '03-06') {
        await testInfo.attach('otp-format-observation', {
          body: JSON.stringify({
            accountId: ownedAccount.id,
            requestCount: submission.requestCount,
            responseStatus: submission.responseStatus,
            otpLength: otp.length,
            otpPattern: dataValue(expected.otpPattern, 'otpPattern'),
          }, null, 2),
          contentType: 'application/json',
        });
        expect(otp, 'OTP demo hiển thị phải khớp 6 chữ số')
          .toMatch(new RegExp(dataValue(expected.otpPattern, 'otpPattern')));
        return;
      }

      if (id === '03-19') {
        await testInfo.attach('step2-transition-observation', {
          body: JSON.stringify({
            accountId: ownedAccount.id,
            requestCount: submission.requestCount,
            responseStatus: submission.responseStatus,
            otpPresent: otp.length > 0,
          }, null, 2),
          contentType: 'application/json',
        });
        await expect.soft(reqUi.form, 'Form xin mã bước 1 được thay thế')
          .toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
        await expect.soft(resUi.form, 'Form đặt lại mật khẩu bước 2 hiển thị')
          .toBeVisible({ visible: dataValue(expected.resetFormVisible, 'resetFormVisible') });
        await expect.soft(resUi.demoOtp, 'Vùng OTP demo hiển thị')
          .toBeVisible({ visible: dataValue(expected.otpVisible, 'otpVisible') });
        expect.soft(otp.length, 'OTP demo có giá trị không rỗng').toBeGreaterThan(0);
        return;
      }

      if (id === '03-07') {
        const step = dataValue(expected.currentStep, 'currentStep');
        const total = dataValue(expected.totalSteps, 'totalSteps');
        const indicator = new RegExp(`(?:bước|step)\\s*${step}\\s*(?:/|trên|of|trong)\\s*${total}\\b`, 'i');
        await expect(resUi.main.getByText(indicator), 'Chỉ báo bước hiện tại và tổng số bước ở bước 2').toBeVisible();
        return;
      }

      if (id === '03-08') {
        await expect.soft(resUi.newPassword, 'Ô mật khẩu mới hiển thị').toBeVisible();
        await expect.soft(resUi.newPassword, 'Ô mật khẩu mới có type=password')
          .toHaveAttribute('type', dataValue(expected.newPasswordType, 'newPasswordType'));
        await expect.soft(resUi.confirmPassword, 'Ô xác nhận mật khẩu mới hiển thị').toBeVisible();
        await expect.soft(resUi.confirmPassword, 'Ô xác nhận mật khẩu mới có type=password')
          .toHaveAttribute('type', dataValue(expected.confirmPasswordType, 'confirmPasswordType'));
        return;
      }

      throw new Error(`Unknown FR-03 A case: ${id}`);
    });
    continue;
  }

  throw new Error(`Unsupported FR-03 fixtureType for ${id}: ${String(inputs.fixtureType)}`);
}
