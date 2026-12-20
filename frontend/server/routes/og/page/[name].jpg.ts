// GET /og/page/<name>.jpg
// Share cards for the section pages that have no cover of their own.

const PAGES: Record<string, { eyebrow: string, title: string, theme: 'paper' | 'darkroom' }> = {
  'curriculum-vitae': { eyebrow: 'Curriculum Vitae', title: 'Senior Drupal developer and DevOps engineer', theme: 'paper' },
  'what-i-work-with': { eyebrow: 'What I work with', title: 'Drupal, Nuxt, Docker and the servers underneath', theme: 'darkroom' },
  'projects': { eyebrow: 'Projects', title: 'Platforms built and run for archives, councils and studios', theme: 'paper' },
  'writing': { eyebrow: 'Writing', title: 'Notes on Drupal, Nuxt, self-hosting and civic tech', theme: 'paper' },
}

export default defineEventHandler(async (event) => {
  const name = event.path.match(/\/og\/page\/([a-z-]+)\.jpg/)?.[1] ?? ''
  const page = PAGES[name]
  if (!page) return sendRedirect(event, '/og-image.png', 302)

  const essays = await event.$fetch<any>('/api/wp/projects', { query: { per_page: 3 } }).catch(() => null)
  const cover = essays?.projects?.find((e: any) => e.featuredImage?.src)?.featuredImage?.src ?? null

  return sendShareCard(event, { ...page, imageUrl: cover, format: 'jpeg' })
})
