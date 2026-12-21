import { test, expect } from '@playwright/test'

const SIGNATURES: Record<string, number[]> = {
  'image/png': [0x89, 0x50, 0x4E, 0x47],
  'image/jpeg': [0xFF, 0xD8, 0xFF],
}

async function expectImage(request: any, path: string, type: 'image/png' | 'image/jpeg') {
  const res = await request.get(path, { maxRedirects: 0 })
  expect(res.status(), path).toBe(200)
  expect(res.headers()['content-type']).toBe(type)
  const body = await res.body()
  expect([...body.subarray(0, SIGNATURES[type].length)]).toEqual(SIGNATURES[type])
  expect(body.byteLength).toBeGreaterThan(10_000)
  expect(body.byteLength).toBeLessThan(400_000)
}

test.describe('Share cards', () => {
  test('the default card renders', async ({ request }) => {
    await expectImage(request, '/og-image.png', 'image/png')
  })

  test('an article has its own card and points og:image at it', async ({ page, request }) => {
    const res = await request.get('/api/drupal/blog?page=1&limit=1')
    test.skip(!res.ok(), 'Drupal unreachable')
    const slug = (await res.json()).posts?.[0]?.slug
    test.skip(!slug, 'no articles')

    await expectImage(request, `/og/writing/${slug}.jpg`, 'image/jpeg')
    await page.goto(`/writing/${slug}`)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/og/writing/${slug}\\.jpg$`))
  })

  test('a photo essay has its own card', async ({ request }) => {
    const res = await request.get('/api/wp/projects?per_page=1')
    test.skip(!res.ok(), 'WP unreachable')
    const slug = (await res.json()).projects?.[0]?.slug
    test.skip(!slug, 'no essays')
    await expectImage(request, `/og/photography/${slug}.jpg`, 'image/jpeg')
  })

  test('an unknown article falls back to the default card', async ({ request }) => {
    const res = await request.get('/og/writing/no-such-article.jpg', { maxRedirects: 0 })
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
