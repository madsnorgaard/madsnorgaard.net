// GET /og/photography/<slug>.jpg
// Share card for a photo essay: the cover photograph beside the title on the
// darkroom ground, dated from the photographs' own EXIF. Falls back to the
// site card.

export default defineEventHandler(async (event) => {
  const slug = event.path.match(/\/og\/photography\/([a-z0-9-]+)\.jpg/)?.[1] ?? ''
  try {
    const essay = await event.$fetch<any>(`/api/wp/projects/${slug}`)
    const years = essay.years
      ? essay.years.from === essay.years.to ? `${essay.years.from}` : `${essay.years.from}-${essay.years.to}`
      : null
    const category = essay.categories?.[0]?.name ?? 'Photo essay'
    return await sendShareCard(event, {
      eyebrow: years ? `${category} · Photographed ${years}` : category,
      title: essay.title,
      imageUrl: essay.featuredImage?.src,
      theme: 'darkroom',
      format: 'jpeg',
    })
  }
  catch (err) {
    console.error('[og/photography] card render failed, falling back to the site card', { slug }, err)
    return sendRedirect(event, '/og-image.png', 302)
  }
})
