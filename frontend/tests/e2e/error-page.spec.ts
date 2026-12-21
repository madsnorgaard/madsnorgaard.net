import { test, expect } from '@playwright/test'

test.describe('Error page (404)', () => {
  test('answers 404 with a heading that names the problem', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.locator('.error-page__path')).toHaveText('/this-page-does-not-exist')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('suggests pages that match words in the missing address', async ({ page }) => {
    await page.goto('/writing-about-drupal-gone', { waitUntil: 'networkidle' })
    const guesses = page.locator('section[aria-labelledby="guesses-title"] .error-page__hit')
    await expect(guesses.first()).toBeVisible({ timeout: 10000 })
  })

  test('search finds pages and a result navigates away from the error', async ({ page }) => {
    await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    await page.getByRole('searchbox').fill('Drupal')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    const first = page.locator('section[aria-labelledby="search-title"] .error-page__hit').first()
    await expect(first).toBeVisible({ timeout: 10000 })
    const href = await first.getAttribute('href')
    await first.click()
    await page.waitForURL(`**${href}`, { timeout: 10000 })
    await expect(page.locator('.error-page')).toHaveCount(0)
  })

  test('section links leave the error page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    await page.locator('.error-page__sections a', { hasText: 'Writing' }).click()
    await page.waitForURL('**/writing', { timeout: 10000 })
    await expect(page.getByRole('heading', { level: 1, name: 'Writing' })).toBeVisible()
  })

  test('site header navigation is present on error page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    await expect(page.locator('.site-header__logo')).toBeVisible()
    await expect(page.locator('.site-nav a', { hasText: 'CV' })).toBeVisible()
    await expect(page.locator('.site-nav a', { hasText: 'Writing' })).toBeVisible()
  })
})
