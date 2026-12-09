import { createHash } from 'node:crypto';
import type { APIRequestContext, Dialog, Locator, Page, Request, Response } from '@playwright/test';
import fr03Data from '../data/fr03.json';
import fr03Fixture from '../data/fr03-fixture.json';
import { test as base, expect } from './test';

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
export const otpCases = fr03Data.filter(row => row.slice === 'otp');
export const resetCases = fr03Data.filter(row => row.slice === 'reset');

export type OwnedAccount = {
  id: number;
  name: string;
  email: string;
  password: string;
};

export type UnregisteredUser = {
  email: string;
};

type AdminUserRow = {
  id: number;
  name: string;
  email: string;
  role: string;
};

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

export function resetUi(page: Page) {
  const main = page.getByRole('main');
  const resetSubmit = page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true });
  const form = main.locator('form').filter({ has: resetSubmit });
  const otpLabel = form.locator('label').filter({ hasText: /^Mã OTP/ });
  const otp = form.getByLabel(/^Mã OTP/)
    .or(otpLabel.locator('..').locator('input'));
  const newPasswordLabel = form.locator('label').filter({ hasText: /^Mật khẩu mới/ });
  const newPassword = form.getByLabel(/^Mật khẩu mới/)
    .or(newPasswordLabel.locator('..').locator('input'));
  const confirmPasswordLabel = form.locator('label').filter({ hasText: /^Xác nhận mật khẩu mới/ });
  const confirmPassword = form.getByLabel(/^Xác nhận mật khẩu mới/)
    .or(confirmPasswordLabel.locator('..').locator('input'));

  return {
    main,
    form,
    otpLabel,
    otp,
    newPasswordLabel,
    newPassword,
    confirmPasswordLabel,
    confirmPassword,
    resetSubmit: form.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }),
    backToRequest: form.getByRole('button', { name: /Quay lại/ }),
    demoOtp: form.getByText(/^Mã OTP của bạn là:/),
  };
}

export async function extractDemoOtp(demoOtpLocator: Locator): Promise<string> {
  const raw = await demoOtpLocator.innerText();
  const match = raw.match(/^Mã OTP của bạn là:\s*(.+)$/);
  if (!match || !match[1].trim()) {
    throw new Error(`Unable to extract demo OTP from text: ${JSON.stringify(raw)}`);
  }
  return match[1].trim();
}

export async function findInlineErrorAboveSubmit(form: Locator, submit: Locator) {
  const submitBox = await submit.boundingBox();
  if (!submitBox) {
    return { hasInlineError: false, texts: [] as string[] };
  }
  const candidates = form.locator('p, div, span').filter({ hasNot: form.page().locator('label, input, button') });
  const count = await candidates.count();
  const texts: string[] = [];
  for (let i = 0; i < count; i++) {
    const item = candidates.nth(i);
    if (!(await item.isVisible())) continue;
    const text = (await item.innerText()).trim();
    if (!text) continue;
    const box = await item.boundingBox();
    if (box && box.y + box.height <= submitBox.y + 1) {
      texts.push(text);
    }
  }
  return { hasInlineError: texts.length > 0, texts };
}

async function observeFormSubmission(
  page: Page,
  targetField: Locator,
  submit: Locator,
  requestUrl: string,
  errorMessage: string,
) {
  const matches = (request: Request) => request.method() === 'POST' && request.url() === requestUrl;
  let requestCount = 0;
  const dialogs: string[] = [];
  const dialogDetails: Array<{ type: string; message: string }> = [];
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
    dialogDetails.push({ type: dialog.type(), message: dialog.message() });
    pendingDialogs.push(dialog.dismiss());
  };

  const observer = await targetField.evaluateHandle((node, message) => {
    if (!(node instanceof HTMLInputElement) || !node.form) throw new Error(message);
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
        isFocused: document.activeElement === node,
      }),
      stop: () => {
        node.removeEventListener('invalid', onInvalid);
        form.removeEventListener('submit', onSubmit, true);
      },
    };
  }, errorMessage);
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
    return { ...invalidAfterResponse, requestCount, responseStatus, dialogs, dialogDetails };
  } finally {
    page.off('request', onRequest);
    page.off('response', onResponse);
    page.off('dialog', onDialog);
    await observer.evaluate(state => state.stop()).finally(() => observer.dispose());
  }
}

export function observeEmailSubmission(page: Page, email: Locator, submit: Locator, requestUrl: string) {
  return observeFormSubmission(page, email, submit, requestUrl, 'FR-03 email must be in the request form');
}

export function observeResetSubmission(page: Page, targetField: Locator, submit: Locator, requestUrl: string) {
  return observeFormSubmission(page, targetField, submit, requestUrl, 'FR-03 target field must be in the reset form');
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

function assertRunMetadata() {
  if (!process.env.HW04_RUN_ID || !process.env.HW04_FEATURE) {
    throw new Error('Missing HW04_RUN_ID or HW04_FEATURE run metadata for FR-03 fixture');
  }
}

export function buildNamespacedEmail(fixtureNamespace: string, kind: 'u' | 'a'): string {
  assertRunMetadata();
  const digest = createHash('sha256').update(`${fixtureNamespace}:${kind}`).digest('hex').slice(0, 12);
  return `${fr03Fixture.emailPrefix}-${kind}-${digest}@${fr03Fixture.emailDomain}`;
}

async function getAdminToken(api: APIRequestContext): Promise<string> {
  const password = process.env[fr03Fixture.seededAdmin.passwordEnv] || fr03Fixture.seededAdmin.defaultPassword;
  const response = await api.post('login', {
    data: { email: fr03Fixture.seededAdmin.email, password },
  });
  if (!response.ok()) {
    throw new Error(`Admin login failed during FR-03 fixture setup/teardown: HTTP ${response.status()}`);
  }
  const body = await response.json() as { token?: unknown };
  if (typeof body.token !== 'string' || !body.token) {
    throw new Error('Admin login did not return a valid token');
  }
  return body.token;
}

async function listAdminUsers(api: APIRequestContext, adminToken: string): Promise<AdminUserRow[]> {
  const response = await api.get('admin/users', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!response.ok()) {
    throw new Error(`Admin user listing failed: HTTP ${response.status()}`);
  }
  const users = await response.json();
  if (!Array.isArray(users)) {
    throw new Error('Admin user listing did not return an array');
  }
  return users as AdminUserRow[];
}

export async function verifyEmailAbsent(api: APIRequestContext, email: string): Promise<void> {
  const token = await getAdminToken(api);
  const users = await listAdminUsers(api, token);
  if (users.some(user => user.email === email)) {
    throw new Error(`Fixture email already exists in isolated SUT: ${email}`);
  }
}

export async function createOwnedAccount(api: APIRequestContext, fixtureNamespace: string): Promise<OwnedAccount> {
  const email = buildNamespacedEmail(fixtureNamespace, 'a');
  const token = await getAdminToken(api);
  const existing = await listAdminUsers(api, token);
  if (existing.some(user => user.email === email)) {
    throw new Error(`Owned account email already exists before setup: ${email}`);
  }

  const suffix = email.split('-').pop()?.split('@')[0] ?? 'user';
  const name = `${fr03Fixture.account.namePrefix} ${suffix}`;
  const password = fr03Fixture.account.initialPassword;

  const registerRes = await api.post('register', {
    data: { name, email, password },
  });
  if (registerRes.status() !== 200) {
    throw new Error(`Owned account registration failed: HTTP ${registerRes.status()}`);
  }
  const registerBody = await registerRes.json() as { id?: unknown };
  if (typeof registerBody.id !== 'number' || !Number.isInteger(registerBody.id) || registerBody.id <= 0) {
    throw new Error(`Owned account registration returned invalid ID: ${JSON.stringify(registerBody.id)}`);
  }

  let usersAfter: AdminUserRow[];
  try {
    usersAfter = await listAdminUsers(api, token);
  } catch (error) {
    await cleanupOwnedAccount(api, { id: registerBody.id, email }).catch(() => {});
    throw error;
  }
  const owned = usersAfter.find(user => user.id === registerBody.id && user.email === email);
  if (!owned) {
    throw new Error(`Ownership verification failed after registration for ID ${registerBody.id} (${email})`);
  }

  return { id: registerBody.id, name, email, password };
}

export async function cleanupOwnedAccount(api: APIRequestContext, account: Pick<OwnedAccount, 'id' | 'email'>): Promise<void> {
  const token = await getAdminToken(api);
  const usersBefore = await listAdminUsers(api, token);
  const owned = usersBefore.find(user => user.id === account.id && user.email === account.email);
  if (!owned) {
    throw new Error(`Ownership verification failed before teardown for ID ${account.id} (${account.email})`);
  }

  const deleteRes = await api.delete(`admin/users/${account.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (deleteRes.status() !== 200) {
    throw new Error(`Owned account deletion failed for ID ${account.id}: HTTP ${deleteRes.status()}`);
  }

  const usersAfter = await listAdminUsers(api, token);
  if (usersAfter.some(user => user.id === account.id || user.email === account.email)) {
    throw new Error(`Owned account still present after teardown for ID ${account.id} (${account.email})`);
  }
}

export async function requestOtpViaUi(page: Page, email: string, apiUrl: string) {
  const reqUi = requestUi(page);
  await reqUi.email.fill(email);
  const submission = await observeEmailSubmission(page, reqUi.email, reqUi.requestSubmit, `${apiUrl}/forgot-password`);
  const resUi = resetUi(page);
  await resUi.form.waitFor({ state: 'visible' });
  const otp = await extractDemoOtp(resUi.demoOtp);
  return { otp, submission, resetUi: resUi };
}

type Fr03Fixtures = {
  unregisteredUser: UnregisteredUser;
  ownedAccount: OwnedAccount;
};

export const test = base.extend<Fr03Fixtures>({
  unregisteredUser: async ({ api, fixtureNamespace }, use) => {
    const email = buildNamespacedEmail(fixtureNamespace, 'u');
    await verifyEmailAbsent(api, email);
    await use({ email });
  },
  ownedAccount: async ({ api, fixtureNamespace }, use) => {
    const account = await createOwnedAccount(api, fixtureNamespace);
    try {
      await use(account);
    } finally {
      await cleanupOwnedAccount(api, account);
    }
  },
});

export { expect };
