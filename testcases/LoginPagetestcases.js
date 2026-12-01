// Test data for HRMS_Login_Functional_Test_Cases.csv
// Real credentials are read from environment variables — never commit them.
// Locally they are loaded from PulseX/.env (see playwright.config.js).
// In Jenkins they are injected from the 'hrms-login' credential.

const validHrUser = {
  email: process.env.HRMS_EMAIL,
  password: process.env.HRMS_PASSWORD,
};

const hasValidUser = Boolean(validHrUser.email && validHrUser.password);

const wrongPassword = 'WrongPass@12345';
const unregisteredUser = {
  email: `unregistered.${Date.now()}@example.com`,
  password: 'SomePass@123',
};
const invalidEmailFormats = ['plainaddress', 'user@', '@example.com', 'user@@example.com'];
const samplePassword = 'Secret@123';

const messages = {
  invalidEmail: 'Enter a valid email address',
  passwordRequired: 'Password is required',
  invalidCredentials: 'Invalid credentials',
};

module.exports = {
  validHrUser,
  hasValidUser,
  wrongPassword,
  unregisteredUser,
  invalidEmailFormats,
  samplePassword,
  messages,
};
