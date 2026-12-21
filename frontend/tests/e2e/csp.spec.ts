import { test, expect } from '@playwright/test'

const PAGES = ['/', '/writing', '/curriculum-vitae', '/photographs/cold-turkey-cape-town', '/no-such-page']

test.describe('Content Security Policy', () => {
  for (const path of PAGES) {
    test(`${path} runs without 'unsafe-inline' and without violations`, async ({ page }) => {
      const violations: string[] = []
      page.on('console', (message) => {
        if (/Content Security Policy/i.test(message.text())) violations.push(message.text())
      })
      const response = await page.goto(path, { waitUntil: 'networkidle' })
      const scriptSrc = (response?.headers()['content-security-policy'] ?? '')
        .split(';')
        .find(directive => directive.trim().startsWith('script-src')) ?? ''
      expect(scriptSrc).not.toContain('\'unsafe-inline\'')
      expect(scriptSrc).toContain('\'sha256-')
      await expect.poll(() => page.evaluate(() => !!(document.querySelector('#__nuxt') as any)?.__vue_app__)).toBe(true)
      expect(violations).toEqual([])
    })
  }
})
