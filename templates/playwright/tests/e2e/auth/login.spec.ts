import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { DashboardPage } from '../../pages/DashboardPage'

test.describe('Login', () => {
  let loginPage: LoginPage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
    await loginPage.goto()
  })

  test('valid credentials redirect to dashboard and show user menu', async ({ page }) => {
    const email = process.env['TEST_USER_EMAIL'] ?? 'test@example.com'
    const password = process.env['TEST_USER_PASSWORD'] ?? 'password123'
    await loginPage.login(email, password)

    await page.waitForURL('**/dashboard')
    const dashboard = new DashboardPage(page)
    await expect(dashboard.userMenu).toBeVisible()
  })

  test('invalid credentials show error message without redirect', async ({ page }) => {
    await loginPage.login('wrong@example.com', 'wrongpassword')

    await expect(loginPage.errorMessage).toBeVisible()
    expect(page.url()).toContain('/login')
  })

  test('empty form submit triggers validation without HTTP call', async ({ page }) => {
    const requestPromise = page.waitForRequest('**/auth/**', { timeout: 2_000 }).catch(() => null)
    await loginPage.submitButton.click()

    const request = await requestPromise
    expect(request).toBeNull()
    // HTML5 validation keeps user on login page
    expect(page.url()).toContain('/login')
  })
})
