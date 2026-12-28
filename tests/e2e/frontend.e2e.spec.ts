import { test, expect } from '@playwright/test'

test.describe('BANLOG Public Editorial Universe & Command Center', () => {
  test('renders Castle entrance, Paper World stories, Direct Reading Mode, and article navigation', async ({
    page,
  }) => {
    await page.goto('http://localhost:3000/?p=0')
    await expect(page).toHaveTitle(/بان‌لاگ/)

    // Verify persistent navigation and Paper World section presence
    await expect(page.locator('header.enav')).toBeVisible()
    await expect(page.locator('#paper-world')).toBeAttached()
    await expect(page.locator('.pw-title')).toContainText('جهانِ بین')

    // Switch to Direct Reading Mode and verify real CMS articles load & navigate
    await page.goto('http://localhost:3000/?mode=direct')
    const firstArticle = page.locator('.direct-card__title a').first()
    await expect(firstArticle).toBeVisible()
    await firstArticle.click()
    await expect(page).toHaveURL(/\/news\//)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('renders server-side /news archive with Persian search and keeps /panel intact', async ({ page }) => {
    await page.goto('http://localhost:3000/news')
    await expect(page.locator('.direct-card').first()).toBeVisible()

    const panelRes = await page.goto('http://localhost:3000/panel')
    expect(panelRes?.status()).toBe(200)
    await expect(page.locator('body')).toContainText(/بان‌لاگ/)
  })
})
