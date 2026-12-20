// One 301 hop from every retired URL to its current page, so search engines
// carry rankings across. Writing keeps its /writing/ prefix, so old article
// aliases are redirected by pages/writing/[slug].vue instead.

const SECTION_MOVES: Record<string, string> = {
  '/archive': '/photography',
  '/proj': '/photography',
  '/photographs': '/photography',
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return

  const url = getRequestURL(event)
  const path = url.pathname.replace(/\/+$/, '') || '/'

  const moved = SECTION_MOVES[path]
  if (moved) return sendRedirect(event, moved + url.search, 301)

  const post = path.match(/^\/post\/([a-z0-9-]+)$/)
  if (post) return sendRedirect(event, `/one-picture-stories/${post[1]}${url.search}`, 301)

  const essay = path.match(/^\/proj\/([a-z0-9-]+)$/)
  if (essay) {
    const project = await event.$fetch<{ slug?: string }>(`/api/wp/projects/${essay[1]}`).catch(() => null)
    if (project?.slug) return sendRedirect(event, `/photography/${project.slug}${url.search}`, 301)
  }
})
