// GET /og/writing/<slug>.jpg
// Share card for an article: title, date and reading time on paper, with the
// cover image when the article has one. Falls back to the site card.

export default defineEventHandler(async (event) => {
  const slug = event.path.match(/\/og\/writing\/([a-z0-9-]+)\.jpg/)?.[1] ?? ''
  try {
    const post = await event.$fetch<any>(`/api/drupal/blog/${slug}`)
    const words = String(post.body ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
    const date = new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    return await sendShareCard(event, {
      eyebrow: `Writing · ${date} · ${Math.max(1, Math.round(words / 220))} min read`,
      title: post.title,
      imageUrl: post.coverImage?.url,
      theme: 'paper',
      format: 'jpeg',
    })
  }
  catch (err) {
    console.error('[og/writing] card render failed, falling back to the site card', { slug }, err)
    return sendRedirect(event, '/og-image.png', 302)
  }
})
