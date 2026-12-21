import { test, expect } from '@playwright/test'

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('opens, closes with Escape and closes on navigation', async ({ page }) => {
    await page.goto('/writing', { waitUntil: 'networkidle' })
    const toggle = page.locator('.menu-toggle')
    const projects = page.locator('.site-nav a', { hasText: 'Projects' })

    await expect(projects).toBeHidden()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(projects).toBeVisible()
    await expect(page.locator('.site-nav a.router-link-active')).toHaveText('Writing')

    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
    await expect(projects).toBeHidden()

    await toggle.click()
    await projects.click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(projects).toBeHidden()
  })
})

test('desktop keeps the inline nav without a menu button', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.menu-toggle')).toBeHidden()
  await expect(page.locator('.site-nav a', { hasText: 'Stack' })).toBeVisible()
})
