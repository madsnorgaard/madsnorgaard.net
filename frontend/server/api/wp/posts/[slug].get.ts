// GET /api/wp/posts/:slug
// Returns a single one-picture story with featured image and taxonomy terms.
// The slug is the title slug the site links to; the WP slug of older links
// also resolves, and the response's `slug` says which URL is canonical.

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''

  if (!isValidSlug(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid slug' })
  }

  const config = useRuntimeConfig(event)
  const base = config.photoSiteUrl

  const wpSlug = await resolveStorySlug(base, slug)
  if (wpSlug === undefined) throw wpUnavailable()
  if (!wpSlug) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  const posts = await wpFetch<any[]>(
    `${base}/wp-json/wp/v2/posts?slug=${encodeURIComponent(wpSlug)}&_embed=wp:featuredmedia,wp:term&status=publish`
  )

  if (!Array.isArray(posts)) throw wpUnavailable()
  const post = posts[0]
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  const media = post._embedded?.['wp:featuredmedia']?.[0]

  return {
    id: post.id,
    title: decodeEntities(post.title?.rendered ?? ''),
    slug: storySlug(post),
    wpSlug: post.slug ?? '',
    date: post.date ?? '',
    content: await hydrateGalleryImages(post.content?.rendered ?? '', base),
    excerpt: stripTags(post.excerpt?.rendered ?? ''),
    summary: summarise(post.excerpt?.rendered || post.content?.rendered || '', 155),
    featuredImage: extractFeaturedImage(media),
    categories: extractTermGroup(post, 'category'),
    tags: extractTermGroup(post, 'post_tag'),
  }
})

function extractTermGroup(post: any, taxonomy: string) {
  const groups = post._embedded?.['wp:term'] ?? []
  for (const group of groups) {
    if (Array.isArray(group) && group.length > 0 && group[0]?.taxonomy === taxonomy) {
      return group.map((t: any) => ({
        id: t.id,
        name: decodeEntities(t.name ?? ''),
        slug: t.slug ?? '',
      }))
    }
  }
  return []
}
