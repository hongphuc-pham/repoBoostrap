import { test, expect } from '@playwright/test'
import { DashboardPage } from '../../pages/DashboardPage'

test.describe('Dashboard', () => {
  test('unauthenticated access redirects to /login', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForURL('**/login')
    expect(page.url()).toContain('/login')
  })

  test('authenticated access renders dashboard with no console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 500) {
        errors.push(`HTTP ${response.status()} ${response.url()}`)
      }
    })

    // Authenticate via storage state — set up in global-setup.ts in your project
    const email = process.env['TEST_USER_EMAIL'] ?? 'test@example.com'
    const password = process.env['TEST_USER_PASSWORD'] ?? 'password123'
    await page.goto('/login')
    await page.getByTestId('email-input').fill(email)
    await page.getByTestId('password-input').fill(password)
    await page.getByTestId('login-submit').click()
    await page.waitForURL('**/dashboard', { timeout: 10_000 })

    const dashboard = new DashboardPage(page)
    await dashboard.waitForLoad()

    expect(errors).toHaveLength(0)
    await expect(dashboard.mainContent).toBeVisible()
  })
})
