// Automates testcases/HRMS_Login_Functional_Test_Cases.csv (TC01–TC12)
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { DashboardPage } = require('../../pages/DashboardPage');
const {
  validHrUser,
  hasValidUser,
  wrongPassword,
  unregisteredUser,
  invalidEmailFormats,
  samplePassword,
} = require('../../testcases/LoginPagetestcases');

const NEEDS_CREDS = 'HRMS_EMAIL and HRMS_PASSWORD must be set (PulseX/.env locally, Jenkins credential in CI)';

test.describe('Authentication - Login', () => {
  /** @type {LoginPage} */
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC01 - valid email and password logs in and redirects to dashboard', async ({ page }) => {
    expect(hasValidUser, NEEDS_CREDS).toBe(true);
    const dashboardPage = new DashboardPage(page);

    await loginPage.login(validHrUser.email, validHrUser.password);

    await dashboardPage.expectLoaded(expect);
    await expect(loginPage.loginButton).toBeHidden();
  });

  test('TC02 - valid email with incorrect password shows error', async ({ page }) => {
    expect(hasValidUser, NEEDS_CREDS).toBe(true);

    const response = page.waitForResponse((r) => loginPage.isLoginRequest(r.request()));
    await loginPage.login(validHrUser.email, wrongPassword);

    expect((await response).ok()).toBeFalsy();
    await expect(loginPage.invalidCredentialsError).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC03 - unregistered email shows error', async ({ page }) => {
    const response = page.waitForResponse((r) => loginPage.isLoginRequest(r.request()));
    await loginPage.login(unregisteredUser.email, unregisteredUser.password);

    expect((await response).ok()).toBeFalsy();
    await expect(loginPage.invalidCredentialsError).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC04 - both fields empty shows required-field validation', async ({ page }) => {
    let apiCalled = false;
    page.on('request', (r) => { if (loginPage.isLoginRequest(r)) apiCalled = true; });

    await loginPage.loginButton.click();

    await expect(loginPage.invalidEmailError).toBeVisible();
    await expect(loginPage.passwordRequiredError).toBeVisible();
    expect(apiCalled).toBe(false);
  });

  test('TC05 - empty email with password shows email validation', async ({ page }) => {
    let apiCalled = false;
    page.on('request', (r) => { if (loginPage.isLoginRequest(r)) apiCalled = true; });

    await loginPage.login('', samplePassword);

    await expect(loginPage.invalidEmailError).toBeVisible();
    await expect(loginPage.passwordRequiredError).toBeHidden();
    expect(apiCalled).toBe(false);
  });

  test('TC06 - empty password with email shows password validation', async ({ page }) => {
    let apiCalled = false;
    page.on('request', (r) => { if (loginPage.isLoginRequest(r)) apiCalled = true; });

    await loginPage.login(unregisteredUser.email, '');

    await expect(loginPage.passwordRequiredError).toBeVisible();
    await expect(loginPage.invalidEmailError).toBeHidden();
    expect(apiCalled).toBe(false);
  });

  for (const badEmail of invalidEmailFormats) {
    test(`TC07 - invalid email format is rejected: "${badEmail}"`, async ({ page }) => {
      let apiCalled = false;
      page.on('request', (r) => { if (loginPage.isLoginRequest(r)) apiCalled = true; });

      await loginPage.login(badEmail, samplePassword);

      await expect(loginPage.invalidEmailError).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
      expect(apiCalled).toBe(false);
    });
  }

  test('TC08 - pressing Enter with valid credentials submits the form', async ({ page }) => {
    expect(hasValidUser, NEEDS_CREDS).toBe(true);
    const dashboardPage = new DashboardPage(page);

    await loginPage.fillCredentials(validHrUser.email, validHrUser.password);
    await loginPage.passwordInput.press('Enter');

    await dashboardPage.expectLoaded(expect);
  });

  test('TC09 - password field masks characters by default', async () => {
    await loginPage.passwordInput.fill(samplePassword);

    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveValue(samplePassword);
  });

  test('TC10 - Show/Hide password toggles visibility', async () => {
    await loginPage.passwordInput.fill(samplePassword);
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

    await loginPage.passwordToggle.click();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
    await expect(loginPage.passwordInput).toHaveValue(samplePassword);

    await loginPage.passwordToggle.click();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveValue(samplePassword);
  });

  test('TC11 - multiple Login clicks do not send duplicate auth requests', async ({ page }) => {
    let loginRequests = 0;
    page.on('request', (r) => { if (loginPage.isLoginRequest(r)) loginRequests++; });

    // Slow the API so repeat clicks land while the first request is in flight.
    await page.route('**/api/auth/login', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    });

    await loginPage.fillCredentials(unregisteredUser.email, unregisteredUser.password);
    const response = page.waitForResponse((r) => loginPage.isLoginRequest(r.request()));
    // 5 rapid clicks (~50ms apart), like an impatient user.
    await loginPage.loginButton.click({ clickCount: 5, delay: 50 });

    await response;
    // Only requests sent while the first one was in flight count as duplicates.
    expect(loginRequests).toBe(1);
  });

  test('TC12 - authentication failure shows error message and stays on login', async ({ page }) => {
    await loginPage.login(unregisteredUser.email, wrongPassword);

    await expect(loginPage.invalidCredentialsError).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.emailInput).toHaveValue(unregisteredUser.email);
  });
});
