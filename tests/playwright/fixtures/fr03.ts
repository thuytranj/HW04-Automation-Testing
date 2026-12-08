import type { Dialog, Locator, Page, Request, Response } from '@playwright/test';
import fr03Data from '../data/fr03.json';

const ids = new Set<string>();
for (const row of fr03Data) {
  if (!/^03-\d{2}$/.test(row.id) || ids.has(row.id)) {
    throw new Error(`Invalid or duplicate FR-03 case ID: ${row.id}`);
  }
  if (!row.slice || !row.title || !row.oracleRef.length ||
      !Object.values(row.expected).some(value => value !== undefined)) {
    throw new Error(`Incomplete FR-03 request data: ${row.id}`);
  }
  ids.add(row.id);
}

export const requestCases = fr03Data.filter(row => row.slice === 'request');

export function requestUi(page: Page) {
  const main = page.getByRole('main');
  const requestSubmit = page.getByRole('button', { name: 'Lấy mã OTP', exact: true });
  const form = main.locator('form').filter({ has: requestSubmit });
  const emailLabel = form.locator('label').filter({ hasText: /^Nhập Email của bạn/ });
  const email = form.getByLabel(/^Nhập Email của bạn/)
    .or(emailLabel.locator('..').locator('input'));

  return {
    main,
    form,
    emailLabel,
    email,
    requestSubmit: form.getByRole('button', { name: 'Lấy mã OTP', exact: true }),
    recoveryLink: main.getByRole('link', { name: 'Quên mật khẩu?', exact: true }),
    backToLogin: main.getByRole('link', { name: 'Quay lại đăng nhập', exact: true })
      .or(main.getByRole('button', { name: 'Quay lại đăng nhập', exact: true })),
    demoOtp: main.getByText(/^Mã OTP của bạn là:/),
  };
}

export async function observeEmailSubmission(page: Page, email: Locator, submit: Locator, requestUrl: string) {
  const matches = (request: Request) => request.method() === 'POST' && request.url() === requestUrl;
  let requestCount = 0;
  const dialogs: string[] = [];
  const pendingDialogs: Promise<void>[] = [];
  let responseStatus: number | null = null;
  let resolveResponse: (response: Response) => void = () => {};
  const firstResponse = new Promise<Response>(resolve => { resolveResponse = resolve; });

  const onRequest = (request: Request) => {
    if (matches(request)) requestCount++;
  };
  const onResponse = (response: Response) => {
    if (matches(response.request())) resolveResponse(response);
  };
  const onDialog = (dialog: Dialog) => {
    dialogs.push(dialog.type());
    pendingDialogs.push(dialog.dismiss());
  };

  const observer = await email.evaluateHandle(node => {
    if (!(node instanceof HTMLInputElement) || !node.form) throw new Error('FR-03 email must be in the request form');
    const form = node.form;
    let invalidEvent = false;
    let submitEvent = false;
    const onInvalid = () => { invalidEvent = true; };
    const onSubmit = () => { submitEvent = true; };
    node.addEventListener('invalid', onInvalid);
    form.addEventListener('submit', onSubmit, true);
    return {
      snapshot: () => ({
        invalidEvent,
        submitEvent,
        valueMissing: node.validity.valueMissing,
        typeMismatch: node.validity.typeMismatch,
      }),
      stop: () => {
        node.removeEventListener('invalid', onInvalid);
        form.removeEventListener('submit', onSubmit, true);
      },
    };
  });
  page.on('request', onRequest);
  page.on('response', onResponse);
  page.on('dialog', onDialog);
  try {
    await submit.click();
    const validity = await observer.evaluate(state => state.snapshot());

    // Native validation fires synchronously and cancels submit. If a submit
    // got through, allow the matching response to settle before reading UI.
    if (validity.submitEvent || requestCount > 0) {
      let deadline: ReturnType<typeof setTimeout> | undefined;
      try {
        const response = await Promise.race([
          firstResponse,
          new Promise<null>(resolve => { deadline = setTimeout(() => resolve(null), 5_000); }),
        ]);
        if (response) {
          responseStatus = response.status();
          await response.finished();
        }
      } finally {
        clearTimeout(deadline);
      }
    }
    // Reading the page after a response gives the renderer a turn to process
    // it. An alert raised during this read is recorded and dismissed above.
    const invalidAfterResponse = await observer.evaluate(state => state.snapshot());
    await Promise.all(pendingDialogs);
    return { ...invalidAfterResponse, requestCount, responseStatus, dialogs };
  } finally {
    page.off('request', onRequest);
    page.off('response', onResponse);
    page.off('dialog', onDialog);
    await observer.evaluate(state => state.stop()).finally(() => observer.dispose());
  }
}

export async function checkTabEnvironment(page: Page) {
  // A blank page in the same context inherits the engine and keyboard settings
  // without loading the SUT or changing its focus.
  const control = await page.context().newPage();
  try {
    await control.setContent('<form><input aria-label="Email"><button type="submit">Submit</button></form>');
    await control.getByRole('textbox', { name: 'Email' }).focus();
    await control.keyboard.press('Tab');
    return await control.evaluate(() => ({
      tabReachesButton: document.activeElement === document.querySelector('button'),
      activeTag: document.activeElement?.tagName ?? null,
    }));
  } finally {
    await control.close();
  }
}
