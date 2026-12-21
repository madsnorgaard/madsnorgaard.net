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

  test('a story under its WP slug moves to its title slug, from /post/ in one hop', async ({ request }) => {
    const target = /\/one-picture-stories\/wedding-in-johannesburg-south-africa$/
    await expectMoved(request, '/one-picture-stories/johannesburg-south-africa', target)
    await expectMoved(request, '/post/johannesburg-south-africa', target)
    const page = await request.get('/one-picture-stories/wedding-in-johannesburg-south-africa', { maxRedirects: 0 })
    expect(page.status()).toBe(200)
  })

  test('pages renamed after their titles keep their query strings', async ({ request }) => {
    await expectMoved(request, '/cv', /\/curriculum-vitae$/)
    await expectMoved(request, '/with', /\/what-i-work-with$/)
    await expectMoved(request, '/stories', /\/one-picture-stories$/)
    await expectMoved(request, '/stories/anything', /\/one-picture-stories$/)
    await expectMoved(request, '/lab/fourier-south-africa?n=20', /\/lab\/south-africa-drawn-by-circles\?n=20$/)
    await expectMoved(request, '/lab/fourier-denmark', /\/lab\/denmark-needs-fifteen-machines$/)
    await expectMoved(request, '/lab/coastline-paradox?ruler=5', /\/lab\/how-long-is-denmark\?ruler=5$/)
    await expectMoved(request, '/lab/nobel-lines?country=Denmark', /\/lab\/born-here-won-there\?country=Denmark$/)
    await expectMoved(request, '/lab/nobel-brain-drain', /\/lab\/born-here-won-there$/)
    await expectMoved(request, '/lab/draw?d=abc', /\/lab\/draw-it-then-let-the-circles-draw-it\?d=abc$/)
  })

  test('every URL in the old sitemap answers 200 or one 301 to a 200', async ({ request }) => {
    const old = [
      '/', '/archive', '/cv', '/lab', '/proj', '/projects', '/stories', '/with', '/writing',
      '/lab/coastline-paradox', '/lab/draw', '/lab/fourier-denmark', '/lab/fourier-south-africa', '/lab/nobel-lines',
      '/photographs/cold-turkey-cape-town',
    ]
    for (const from of old) {
      const res = await request.get(from, { maxRedirects: 0 })
      if (res.status() === 301) {
        const next = await request.get(res.headers().location, { maxRedirects: 0 })
        expect(next.status(), `${from} -> ${res.headers().location}`).toBe(200)
      }
      else {
        expect(res.status(), from).toBe(200)
      }
    }
  })

  test('an unknown essay slug is a 404, not a redirect', async ({ request }) => {
    const res = await request.get('/proj/no-such-essay', { maxRedirects: 0 })
    expect(res.status()).toBe(404)
  })
})
