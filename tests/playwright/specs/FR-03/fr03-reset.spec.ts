import {
  expect,
  observeResetSubmission,
  requestOtpViaUi,
  requestUi,
  resetCases,
  resetUi,
  test,
} from '../../fixtures/fr03';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-03 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of resetCases) {
  test(`${id} ${title}`, async ({ page, sut, ownedAccount }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
    await page.goto(new URL(inputs.startPath, sut.web).href);
    const reqUi = requestUi(page);
    await expect(reqUi.form).toBeVisible();

    const { otp: issuedOtp, resetUi: resUi } = await requestOtpViaUi(page, ownedAccount.email, sut.api);

    if (id === '03-16' || id === '03-18') {
      const otpInput = inputs.useIssuedOtp ? issuedOtp : dataValue(inputs.otp, 'otp');
      const newPasswordInput = dataValue(inputs.newPassword, 'newPassword');
      await resUi.otp.fill(otpInput);
      await resUi.newPassword.fill(newPasswordInput);
      if (inputs.confirmPassword !== undefined && (await resUi.confirmPassword.count()) > 0) {
        await resUi.confirmPassword.fill(inputs.confirmPassword);
      }

      const targetKey = dataValue(expected.targetField, 'targetField');
      if (targetKey !== 'otp' && targetKey !== 'newPassword') {
        throw new Error(`Unknown FR-03 reset required targetField: ${targetKey}`);
      }
      const targetField = resUi[targetKey];
      const observed = await observeResetSubmission(page, targetField, resUi.resetSubmit, `${sut.api}/reset-password`);

      await testInfo.attach('reset-required-observation', {
        body: JSON.stringify({
          accountId: ownedAccount.id,
          targetField: targetKey,
          valueMissing: observed.valueMissing,
          invalidEvent: observed.invalidEvent,
          isFocused: observed.isFocused,
          requestCount: observed.requestCount,
          responseStatus: observed.responseStatus,
          dialogs: observed.dialogs,
        }, null, 2),
        contentType: 'application/json',
      });

      expect.soft(observed.valueMissing, `HTML validity.valueMissing tại ${targetKey}`)
        .toBe(dataValue(expected.valueMissing, 'valueMissing'));
      expect.soft(observed.invalidEvent, `Sự kiện invalid tại ${targetKey}`)
        .toBe(dataValue(expected.invalidEvent, 'invalidEvent'));
      expect.soft(observed.isFocused, `Focus đặt tại ${targetKey} khi submit thiếu`)
        .toBe(true);
      await expect.soft(targetField, `Control ${targetKey} giữ focus`).toBeFocused();
      expect.soft(observed.requestCount, 'Số POST reset-password sau khi submit')
        .toBe(dataValue(expected.requestCount, 'requestCount'));
      await expect.soft(resUi.form, 'Form đặt lại mật khẩu giữ nguyên')
        .toBeVisible({ visible: dataValue(expected.resetFormVisible, 'resetFormVisible') });
      return;
    }

    if (id === '03-23') {
      const sampleOtp = dataValue(inputs.otp, 'otp');
      await resUi.otp.fill(sampleOtp);
      const actualOtp = await resUi.otp.inputValue();
      await testInfo.attach('otp-input-preservation', {
        body: JSON.stringify({
          accountId: ownedAccount.id,
          preservedLength: actualOtp.length,
        }, null, 2),
        contentType: 'application/json',
      });
      await expect(resUi.otp, 'Ô OTP giữ nguyên đủ sáu chữ số kể cả số 0 ở đầu')
        .toHaveValue(dataValue(expected.otpValue, 'otpValue'));
      return;
    }

    if (id === '03-24') {
      const samplePassword = dataValue(inputs.newPassword, 'newPassword');
      await resUi.newPassword.fill(samplePassword);
      const actualPassword = await resUi.newPassword.inputValue();
      await testInfo.attach('password-input-preservation', {
        body: JSON.stringify({
          accountId: ownedAccount.id,
          preservedLength: actualPassword.length,
        }, null, 2),
        contentType: 'application/json',
      });
      await expect(resUi.newPassword, 'Ô mật khẩu mới giữ nguyên ký tự đặc biệt hợp lệ')
        .toHaveValue(dataValue(expected.newPasswordValue, 'newPasswordValue'));
      return;
    }

    throw new Error(`Unknown FR-03 reset case: ${id}`);
  });
}
