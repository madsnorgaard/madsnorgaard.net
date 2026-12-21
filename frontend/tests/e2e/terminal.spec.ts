import { test, expect } from '@playwright/test'

async function focusTerminal(page: import('@playwright/test').Page) {
  const terminal = page.locator('.terminal')
  await terminal.scrollIntoViewIfNeeded()
  await expect(page.locator('.terminal__current')).toBeVisible({ timeout: 15_000 })
  await terminal.click()
  await expect(page.locator('.terminal__hidden-input')).toBeFocused()
}

async function runCommand(page: import('@playwright/test').Page, command: string) {
  const prevCount = await page.locator('.terminal__history-item').count()
  await page.keyboard.type(command)
  await page.keyboard.press('Enter')
  await expect(page.locator('.terminal__history-item')).toHaveCount(prevCount + 1, { timeout: 10_000 })
}

test.describe('Terminal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/curriculum-vitae', { waitUntil: 'networkidle' })
    await focusTerminal(page)
  })

  test('renders with correct prompt', async ({ page }) => {
    await expect(page.locator('.terminal__prompt')).toContainText('visitor@madsnorgaard.net:~$')
  })

  test('whoami: returns name and bio', async ({ page }) => {
    await runCommand(page, 'whoami')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('Mads Nørgaard')
    await expect(output).toContainText('Skanderborg, Denmark')
  })

  test('help: lists available commands', async ({ page }) => {
    await runCommand(page, 'help')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText(/available commands/i)
    await expect(output).toContainText('whoami')
    await expect(output).toContainText('skills')
    await expect(output).toContainText('contact')
  })

  test('sudo: reports to sudoers', async ({ page }) => {
    await runCommand(page, 'sudo')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('sudoers')
  })

  test('git blame: returns witty response', async ({ page }) => {
    await runCommand(page, 'git blame')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('your fault')
  })

  test('exit: refuses to let you leave', async ({ page }) => {
    await runCommand(page, 'exit')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('You cannot leave')
  })

  test('unknown command: shows not found message', async ({ page }) => {
    await runCommand(page, 'foobar')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('command not found')
    await expect(output).toContainText("Type 'help'")
  })

  test('arrow-up restores previous command', async ({ page }) => {
    // Run a command first
    await runCommand(page, 'whoami')

    // Press arrow up to restore history
    await page.keyboard.press('ArrowUp')

    // The displayed input should show previous command
    await expect(page.locator('.terminal__input-display')).toContainText('whoami')
  })

  test('tab completes whoami from "who"', async ({ page }) => {
    await page.keyboard.type('who')
    await page.keyboard.press('Tab')
    await expect(page.locator('.terminal__input-display')).toContainText('whoami')
  })

  test('skills: lists technologies', async ({ page }) => {
    await runCommand(page, 'skills')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('Drupal')
    await expect(output).toContainText('Docker')
  })

  test('contact: shows email', async ({ page }) => {
    await runCommand(page, 'contact')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('mads@madsnorgaard.net')
  })

  test('git status: shows clean working tree', async ({ page }) => {
    await runCommand(page, 'git status')
    const output = page.locator('.terminal__history-item').last().locator('.terminal__output-text')
    await expect(output).toContainText('nothing to commit')
  })

  test('clear: empties history', async ({ page }) => {
    await runCommand(page, 'whoami')
    await expect(page.locator('.terminal__history-item')).toHaveCount(1)

    await page.keyboard.type('clear')
    await page.keyboard.press('Enter')

    await expect(page.locator('.terminal__history-item')).toHaveCount(0)
  })

  test('Escape lets go of the keyboard', async ({ page }) => {
    await page.keyboard.press('Escape')
    await expect(page.locator('.terminal__hidden-input')).not.toBeFocused()
  })
})

test.describe('Terminal placement', () => {
  test('booting does not take focus or move the page', async ({ page }) => {
    await page.goto('/curriculum-vitae', { waitUntil: 'networkidle' })
    await page.locator('.terminal').scrollIntoViewIfNeeded()
    await expect(page.locator('.terminal__current')).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.terminal__hidden-input')).not.toBeFocused()
  })

  for (const device of [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    { name: 'tablet', viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true },
  ]) {
    test(`is not shown on a ${device.name}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: device.viewport, hasTouch: device.hasTouch, isMobile: device.isMobile })
      const page = await context.newPage()
      await page.goto('/curriculum-vitae', { waitUntil: 'networkidle' })
      await expect(page.getByRole('heading', { level: 1, name: 'Curriculum Vitae' })).toBeVisible()
      await expect(page.locator('.terminal')).toHaveCount(0)
      await context.close()
    })
  }
})
