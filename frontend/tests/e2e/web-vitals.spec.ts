import { test, expect } from '@playwright/test'

test('Core Web Vitals reach Plausible as events with a rating and bucket (INP only after a slow enough interaction)', async ({ page }) => {
  await page.route(/analytics\./, route => route.abort())
  await page.addInitScript(() => {
    const events: unknown[][] = []
    ;(window as any).__events = events
    ;(window as any).plausible = (...args: unknown[]) => events.push(args)
  })
  await page.goto('/writing', { waitUntil: 'networkidle' })
  await page.mouse.click(600, 500)
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(async () => page.evaluate(() =>
    ((window as any).__events as unknown[][])
      .filter(([name]) => name === 'Web Vitals')
      .map(([, options]) => (options as { props: { metric: string } }).props.metric)
      .filter(metric => metric !== 'INP')
      .sort(),
  )).toEqual(['CLS', 'LCP'])
  const props = await page.evaluate(() => ((window as any).__events as unknown[][]).find(([name]) => name === 'Web Vitals')?.[1])
  expect(props).toMatchObject({ props: { page: '/writing', rating: expect.stringMatching(/good|needs-improvement|poor/), bucket: expect.stringMatching(/^(<=|>) /) } })
})
