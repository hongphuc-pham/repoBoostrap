import { test as base } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'

type AuthFixtures = {
  authenticatedPage: ReturnType<typeof base.extend> extends { page: infer P } ? P : never
}

// Extend base test with a pre-authenticated browser state.
// Copy this fixture and set TEST_USER_EMAIL / TEST_USER_PASSWORD in your .env.test.
export const test = base.extend<Pick<AuthFixtures, never> & { loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()

    const email = process.env['TEST_USER_EMAIL'] ?? 'test@example.com'
    const password = process.env['TEST_USER_PASSWORD'] ?? 'password123'
    await loginPage.login(email, password)

    await page.waitForURL('**/dashboard', { timeout: 10_000 })
    await use(loginPage)
  },
})

export { expect } from '@playwright/test'
