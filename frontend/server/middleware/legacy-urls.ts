// One 301 hop from every retired URL to its current page, so search engines
// carry rankings across. Writing keeps its /writing/ prefix, so old article
// aliases are redirected by pages/writing/[slug].vue instead; one-picture
// stories under their WP slug are redirected by their page the same way.

import { LAB_MOVES } from '~/utils/lab-experiments'

const PAGE_MOVES: Record<string, string> = {
  '/archive': '/photography',
  '/proj': '/photography',
  '/photographs': '/photography',
  '/stories': '/one-picture-stories',
  '/cv': '/curriculum-vitae',
  '/with': '/what-i-work-with',
  ...LAB_MOVES,
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return

  const url = getRequestURL(event)
  const path = url.pathname.replace(/\/+$/, '') || '/'

  const moved = PAGE_MOVES[path]
  if (moved) return sendRedirect(event, moved + url.search, 301)

  if (path.startsWith('/stories/')) return sendRedirect(event, '/one-picture-stories', 301)

  const post = path.match(/^\/post\/([a-z0-9-]+)$/)
  if (post) {
    const story = await event.$fetch<{ slug?: string }>(`/api/wp/posts/${post[1]}`).catch(() => null)
    return sendRedirect(event, `/one-picture-stories/${story?.slug || post[1]}${url.search}`, 301)
  }

  const essay = path.match(/^\/proj\/([a-z0-9-]+)$/)
  if (essay) {
    const project = await event.$fetch<{ slug?: string }>(`/api/wp/projects/${essay[1]}`).catch((error) => {
      if (error?.statusCode !== 404) throw createError({ statusCode: 503, statusMessage: 'Temporarily unavailable' })
      return null
    })
    if (project?.slug) return sendRedirect(event, `/photography/${project.slug}${url.search}`, 301)
  }
})
