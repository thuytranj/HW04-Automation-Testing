import { test, expect } from '../../fixtures/test';
import { checkTabEnvironment, observeEmailSubmission, requestCases, requestUi } from '../../fixtures/fr03';

function dataValue<T>(value: T | undefined, field: string): T {
  if (value === undefined) throw new Error(`Missing FR-03 data: ${field}`);
  return value;
}

for (const { id, title, oracleRef, inputs, expected } of requestCases) {
  test(`${id} ${title}`, async ({ page, sut }, testInfo) => {
    testInfo.annotations.push({ type: 'oracle', description: oracleRef.join(', ') });
    await page.goto(new URL(inputs.startPath, sut.web).href);
    const ui = requestUi(page);

    if (id === '03-01') {
      await ui.recoveryLink.click();
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      await expect(ui.form).toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
      const step = dataValue(expected.currentStep, 'currentStep');
      const total = dataValue(expected.totalSteps, 'totalSteps');
      const indicator = new RegExp(`(?:bước|step)\\s*${step}\\s*(?:/|trên|of|trong)\\s*${total}\\b`, 'i');
      await expect(ui.main.getByText(indicator), 'Chỉ báo bước hiện tại và tổng số bước').toBeVisible();
      return;
    }

    await expect(ui.form).toBeVisible();

    if (id === '03-02') {
      await expect(ui.backToLogin, 'Hành động quay lại thuộc nội dung luồng quên mật khẩu')
        .toBeVisible({ visible: dataValue(expected.backActionVisible, 'backActionVisible') });
      await ui.backToLogin.click();
      await expect(page).toHaveURL(new URL(dataValue(expected.path, 'path'), sut.web).href);
      return;
    }

    if (id === '03-03' || id === '03-04') {
      await ui.email.fill(dataValue(inputs.email, 'email'));
      const observed = await observeEmailSubmission(page, ui.email, ui.requestSubmit, `${sut.api}/forgot-password`);
      await testInfo.attach('email-submission-observation', {
        body: JSON.stringify(observed, null, 2),
        contentType: 'application/json',
      });
      if (id === '03-03') {
        expect.soft(observed.valueMissing, 'HTML validity.valueMissing tại ô email').toBe(dataValue(expected.valueMissing, 'valueMissing'));
      } else {
        await expect.soft(ui.email, 'FR-22 yêu cầu type=email').toHaveAttribute('type', dataValue(expected.emailType, 'emailType'));
        expect.soft(observed.typeMismatch, 'HTML validity.typeMismatch tại ô email').toBe(dataValue(expected.typeMismatch, 'typeMismatch'));
      }
      expect.soft(observed.invalidEvent, 'Sự kiện invalid tại ô email').toBe(dataValue(expected.invalidEvent, 'invalidEvent'));
      expect.soft(observed.requestCount, 'Số POST xin OTP sau khi submit').toBe(dataValue(expected.requestCount, 'requestCount'));
      await expect.soft(ui.form).toBeVisible({ visible: dataValue(expected.requestFormVisible, 'requestFormVisible') });
      await expect.soft(ui.demoOtp).toBeVisible({ visible: dataValue(expected.otpVisible, 'otpVisible') });
      return;
    }

    if (id === '03-20') {
      const environment = await checkTabEnvironment(page);
      await testInfo.attach('tab-environment', {
        body: JSON.stringify(environment, null, 2),
        contentType: 'application/json',
      });
      if (!environment.tabReachesButton) {
        const reason = `Tab trên form đối chứng không tới nút submit (active: ${environment.activeTag})`;
        testInfo.annotations.push({ type: 'environment issue', description: reason });
        test.skip(true, reason);
      }
      await ui.email.focus();
      await page.keyboard.press(dataValue(inputs.key, 'key'));
      const target = dataValue(expected.focusedControl, 'focusedControl');
      if (target !== 'requestSubmit') throw new Error(`Unknown FR-03 request focus target: ${target}`);
      await expect(ui[target]).toBeFocused();
      return;
    }

    if (id === '03-21') {
      await expect(ui.emailLabel).toBeVisible();
      await expect(ui.emailLabel.locator('..'), 'Ký hiệu bắt buộc hiển thị cạnh nhãn email')
        .toContainText(dataValue(expected.requiredMarker, 'requiredMarker'), { useInnerText: true });
      return;
    }

    throw new Error(`Unknown FR-03 request case: ${id}`);
  });
}
