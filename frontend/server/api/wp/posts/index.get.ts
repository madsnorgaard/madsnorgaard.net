// GET /api/wp/posts
// Every one-picture story, newest first, for the /one-picture-stories index.

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig(event).photoSiteUrl

  const posts = await wpFetch<any[]>(
    `${base}/wp-json/wp/v2/posts?per_page=100&status=publish&_embed=wp:featuredmedia&_fields=id,title,slug,date,excerpt,_links,_embedded`
  )

  if (!Array.isArray(posts)) throw wpUnavailable()

  return posts
    .map((post) => {
      const media = post._embedded?.['wp:featuredmedia']?.[0]
      return {
        id: post.id,
        title: decodeEntities(post.title?.rendered ?? ''),
        slug: storySlug(post),
        date: post.date ?? '',
        excerpt: stripTags(post.excerpt?.rendered ?? ''),
        featuredImage: extractFeaturedImage(media),
      }
    })
    .filter(post => post.featuredImage?.src)
})
