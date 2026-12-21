import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('has correct page title', async ({ page }) => {
    await expect(page).toHaveTitle(/Mads Nørgaard/)
  })

  test('footer says where the page came from and when the site was deployed', async ({ page }) => {
    await expect(page.locator('.site-colophon')).toHaveText(/^Served from Germany( in \d+ ms)?, deployed .+/, { timeout: 15_000 })
  })

  test('has no shell, which lives on the CV page', async ({ page }) => {
    await expect(page.locator('.terminal')).toHaveCount(0)
  })

  test('status block renders', async ({ page }) => {
    await expect(page.locator('.status-block')).toBeVisible()
    await expect(page.locator('.status-block__label')).toContainText('Now')
  })

  test('status block shows location and employer', async ({ page }) => {
    const rows = page.locator('.status-block__row')
    await expect(rows.filter({ hasText: 'location' })).toBeVisible()
    await expect(rows.filter({ hasText: 'employer' })).toBeVisible()
  })

  test('navigation links are present', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'CV', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Writing', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  })
})
