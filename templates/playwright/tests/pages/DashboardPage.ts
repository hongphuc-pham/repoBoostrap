import { type Page, type Locator } from '@playwright/test'

export class DashboardPage {
  readonly page: Page
  readonly userMenu: Locator
  readonly mainContent: Locator

  constructor(page: Page) {
    this.page = page
    this.userMenu = page.getByTestId('user-menu')
    this.mainContent = page.getByTestId('dashboard-content')
  }

  async goto() {
    await this.page.goto('/dashboard')
  }

  async waitForLoad() {
    await this.mainContent.waitFor({ state: 'visible' })
  }
}
