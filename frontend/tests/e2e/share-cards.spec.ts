import { test, expect } from '@playwright/test'

const PNG_SIGNATURE = [0x89, 0x50, 0x4E, 0x47]

async function expectPng(request: any, path: string) {
  const res = await request.get(path, { maxRedirects: 0 })
  expect(res.status(), path).toBe(200)
  expect(res.headers()['content-type']).toBe('image/png')
  const body = await res.body()
  expect([...body.subarray(0, 4)]).toEqual(PNG_SIGNATURE)
  expect(body.byteLength).toBeGreaterThan(10_000)
}

test.describe('Share cards', () => {
  test('the default card renders', async ({ request }) => {
    await expectPng(request, '/og-image.png')
  })

  test('an article has its own card and points og:image at it', async ({ page, request }) => {
    const res = await request.get('/api/drupal/blog?page=1&limit=1')
    test.skip(!res.ok(), 'Drupal unreachable')
    const slug = (await res.json()).posts?.[0]?.slug
    test.skip(!slug, 'no articles')

    await expectPng(request, `/og/writing/${slug}.png`)
    await page.goto(`/writing/${slug}`)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/og/writing/${slug}\\.png$`))
  })

  test('a photo essay has its own card', async ({ request }) => {
    const res = await request.get('/api/wp/projects?per_page=1')
    test.skip(!res.ok(), 'WP unreachable')
    const slug = (await res.json()).projects?.[0]?.slug
    test.skip(!slug, 'no essays')
    await expectPng(request, `/og/photography/${slug}.png`)
  })

  test('an unknown article falls back to the default card', async ({ request }) => {
    const res = await request.get('/og/writing/no-such-article.png', { maxRedirects: 0 })
    expect(res.status()).toBe(302)
    expect(res.headers().location).toBe('/og-image.png')
  })
})

test('the writing feed is valid RSS with article links', async ({ request }) => {
  const res = await request.get('/feed.xml')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/rss+xml')
  const xml = await res.text()
  expect(xml).toContain('<rss version="2.0"')
  expect(xml).toMatch(/<link>https:\/\/madsnorgaard\.net\/writing\/[a-z0-9-]+<\/link>/)
})
