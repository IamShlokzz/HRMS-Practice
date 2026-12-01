class DashboardPage {
  constructor(page) {
    this.page = page;
    // TODO: tighten once the post-login landing page heading is confirmed.
    this.dashboardHeading = page.getByRole('heading', { name: /dashboard/i }).first();
  }

  async expectLoaded(expect) {
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 15000 });
  }
}

module.exports = { DashboardPage };
