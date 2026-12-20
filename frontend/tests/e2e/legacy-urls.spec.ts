import { test, expect } from '@playwright/test'

async function expectMoved(request: any, from: string, to: RegExp) {
  const res = await request.get(from, { maxRedirects: 0 })
  expect(res.status(), from).toBe(301)
  expect(res.headers().location, from).toMatch(to)
}

test.describe('Retired URLs answer with one 301', () => {
  test('section indexes move to /photography', async ({ request }) => {
    await expectMoved(request, '/archive', /\/photography$/)
    await expectMoved(request, '/proj', /\/photography$/)
    await expectMoved(request, '/archive?cat=documentary', /\/photography\?cat=documentary$/)
  })

  test('a photo essay moves from its WP slug to its title slug', async ({ request }) => {
    await expectMoved(
      request,
      '/proj/passion-gap-cape-flats-dental-modification',
      /\/photography\/passion-gap-cape-flats$/,
    )
    const page = await request.get('/photography/passion-gap-cape-flats', { maxRedirects: 0 })
    expect(page.status()).toBe(200)
  })

  test('a one-picture story moves from /post/', async ({ request }) => {
    const slug = 'men-playing-a-game-of-dominos-in-the-street-woodstock-2014'
    await expectMoved(request, `/post/${slug}`, new RegExp(`/one-picture-stories/${slug}$`))
  })

  test('an article moves from its pathauto alias to its title slug', async ({ request }) => {
    await expectMoved(
      request,
      '/writing/why-i-spend-many-evenings-south-african-history-online-saho',
      /\/writing\/why-i-spend-many-evenings-on-south-african-history-online-saho$/,
    )
  })

  test('an unknown essay slug is a 404, not a redirect', async ({ request }) => {
    const res = await request.get('/proj/no-such-essay', { maxRedirects: 0 })
    expect(res.status()).toBe(404)
  })
})
