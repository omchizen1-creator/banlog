import { test, expect } from '@playwright/test'

test.describe('BANLOG Frontend & Command Center', () => {
  test('renders BANLOG homepage with Persian RTL title', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/بان‌لاگ/)
  })

  test('renders independent BANLOG Command Center (/panel)', async ({ page }) => {
    await page.goto('http://localhost:3000/panel')
    await expect(page.locator('body')).toContainText(/بان‌لاگ/)
  })
})
