// GET /api/wp/projects/:slug
// Returns a single project with full content (including gallery HTML). The slug
// is the title slug the site links to; the WP slug the old /proj/ URLs used
// also resolves, and the response's `slug` says which URL is canonical.

import { titleSlug } from '~/utils/title-slug'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''

  if (!isValidSlug(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid slug' })
  }

  const config = useRuntimeConfig(event)
  const base = config.photoSiteUrl

  const wpSlug = await resolveWpSlug(base, slug)
  if (wpSlug === undefined) throw wpUnavailable()
  if (!wpSlug) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  const posts = await wpFetch<any[]>(
    `${base}/wp-json/wp/v2/project?slug=${encodeURIComponent(wpSlug)}&_embed=wp:featuredmedia,wp:term&status=publish`
  )

  if (!Array.isArray(posts)) throw wpUnavailable()
  const post = posts[0]
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  }

  const media = post._embedded?.['wp:featuredmedia']?.[0]
  const content: string = post.content?.rendered ?? ''
  const imageIds = [...content.matchAll(/wp-image-(\d+)/g)].map(m => Number(m[1]))
  const exif = await fetchMediaExif(base, imageIds)
  const exifList = Object.values(exif)

  const title = decodeEntities(post.title?.rendered ?? '')
  return {
    id: post.id,
    title,
    slug: titleSlug(title) || post.slug || '',
    wpSlug: post.slug ?? '',
    date: post.date ?? '',
    excerpt: stripTags(post.excerpt?.rendered ?? ''),
    summary: summarise(post.excerpt?.rendered || content, 155),
    content,
    exif,
    years: yearSpan(exifList),
    cameras: cameras(exifList),
    featuredImage: extractFeaturedImage(media),
    categories: extractProjectCats(post),
  }
})

function extractProjectCats(post: any) {
  const terms = post._embedded?.['wp:term'] ?? []
  for (const group of terms) {
    if (Array.isArray(group) && group.length > 0 && group[0]?.taxonomy === 'project_cat') {
      return group.map((t: any) => ({
        id: t.id,
        name: decodeEntities(t.name ?? ''),
        slug: t.slug ?? '',
      }))
    }
  }
  return []
}

let slugIndex: { at: number, entries: { slug: string, title: string }[] } | null = null

async function resolveWpSlug(base: string, slug: string): Promise<string | null | undefined> {
  if (!slugIndex || Date.now() - slugIndex.at > 5 * 60_000) {
    const entries = await wpFetch<any[]>(
      `${base}/wp-json/wp/v2/project?per_page=100&status=publish&_fields=slug,title`
    )
    if (Array.isArray(entries)) {
      slugIndex = {
        at: Date.now(),
        entries: entries.map(e => ({
          slug: e.slug ?? '',
          title: decodeEntities(e.title?.rendered ?? ''),
        })),
      }
    }
  }
  if (!slugIndex) return undefined
  const byTitle = slugIndex.entries.find(e => titleSlug(e.title) === slug)
  if (byTitle) return byTitle.slug
  return slugIndex.entries.find(e => e.slug === slug)?.slug ?? null
}
