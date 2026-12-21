import { titleSlug } from '~/utils/title-slug'

export function storySlug(post: any): string {
  return titleSlug(decodeEntities(post?.title?.rendered ?? '')) || post?.slug || ''
}

/** The WP slug, null when no story matches, undefined when WP failed. */
export async function resolveStorySlug(base: string, slug: string): Promise<string | null | undefined> {
  const posts = await wpFetch<any[]>(
    `${base}/wp-json/wp/v2/posts?per_page=100&status=publish&_fields=slug,title`
  )
  if (!Array.isArray(posts)) return undefined
  const byTitle = posts.find(p => storySlug(p) === slug)
  if (byTitle) return byTitle.slug
  return posts.find(p => p.slug === slug)?.slug ?? null
}
