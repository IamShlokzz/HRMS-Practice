class LoginPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByText('Welcome', { exact: true });
    this.emailInput = page.getByPlaceholder('someone@example.com');
    this.passwordInput = page.getByPlaceholder('Enter your password');
    this.passwordToggle = this.passwordInput.locator('xpath=following-sibling::div//button');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot Password?' });

    // Validation / error messages
    this.invalidEmailError = page.getByText('Enter a valid email address');
    this.passwordRequiredError = page.getByText('Password is required');
    this.invalidCredentialsError = page.getByText('Invalid credentials');
  }

  async goto() {
    await this.page.goto('/login');
    await this.loginButton.waitFor();
  }

  async fillCredentials(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async login(email, password) {
    await this.fillCredentials(email, password);
    await this.loginButton.click();
  }

  /** Matches the login API call so tests can wait on / count it. */
  isLoginRequest(request) {
    return request.method() === 'POST' && request.url().includes('/api/auth/login');
  }
}

module.exports = { LoginPage };
