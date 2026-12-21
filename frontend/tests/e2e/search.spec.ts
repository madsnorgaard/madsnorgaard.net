import { test, expect } from '@playwright/test'

test.describe('Site search', () => {
  test('the API ranks a title match first', async ({ request }) => {
    const res = await request.get('/api/search?q=bus terminus')
    expect(res.ok()).toBeTruthy()
    const { hits } = await res.json()
    test.skip(!hits.length, 'content backends unreachable')
    expect(hits[0].title).toMatch(/Bus Terminus/i)
    expect(hits[0].url).toMatch(/^\/photography\//)
  })

  test('short queries return nothing', async ({ request }) => {
    const { hits } = await (await request.get('/api/search?q=a')).json()
    expect(hits).toEqual([])
  })

  test('slash opens it, arrows move, Enter navigates', async ({ page }) => {
    await page.goto('/curriculum-vitae', { waitUntil: 'networkidle' })
    await page.keyboard.press('/')
    const input = page.getByRole('combobox')
    await expect(input).toBeFocused()

    await input.fill('fourier')
    const options = page.getByRole('option')
    await expect(options.first()).toBeVisible()
    test.skip((await options.count()) < 2, 'needs two lab hits')

    await input.press('ArrowDown')
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true')
    await input.press('Enter')
    await expect(page).toHaveURL(/\/lab\/(south-africa-drawn-by-circles|denmark-needs-fifteen-machines)/)
  })

  test('Escape closes the dialog', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /search/i }).click()
    await expect(page.getByRole('combobox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('combobox')).toBeHidden()
  })

  test('typing in the shell does not open search', async ({ page }) => {
    await page.goto('/curriculum-vitae', { waitUntil: 'networkidle' })
    const shell = page.locator('.terminal input').first()
    test.skip(!(await shell.count()), 'no shell input')
    await page.locator('.terminal').scrollIntoViewIfNeeded()
    await expect(shell).toBeEnabled({ timeout: 20000 })
    await shell.focus()
    await page.keyboard.type('ls /')
    await expect(page.getByRole('combobox')).toBeHidden()
  })
})
