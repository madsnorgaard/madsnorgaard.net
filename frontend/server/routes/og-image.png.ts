// GET /og-image.png
// The site's default share card: name, what Mads does and current
// availability, beside a photograph from the archive.
// Query: ?availability=busy&note=On+vacation

const AVAILABILITY: Record<string, string> = {
  'available': 'Available for work',
  'busy': 'Busy',
  'not-available': 'Not available',
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const availability = String(query.availability || 'available')
  const note = query.note ? String(query.note).slice(0, 60) : ''
  const status = AVAILABILITY[availability] ?? AVAILABILITY.available

  const essays = await event.$fetch<any>('/api/wp/projects', { query: { per_page: 3 } }).catch(() => null)
  const cover = essays?.projects?.find((e: any) => e.featuredImage?.src)?.featuredImage?.src ?? null

  return sendShareCard(event, {
    eyebrow: note ? `${status} · ${note}` : `${status} · Skanderborg, Denmark`,
    title: 'Developer and documentary photographer',
    imageUrl: cover,
    theme: 'paper',
    format: 'png-small',
  })
})
