// GET /api/search?q=drupal
// Searches writing, photo essays, one-picture stories, projects, lab pieces
// and the main pages. The index is built from the site's own API routes and
// kept in memory for ten minutes.

export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q ?? '').slice(0, 80)
  if (normalise(q).length < 2) return { query: q, hits: [] }
  const hits = rank(await searchIndex(event), q)
  setResponseHeader(event, 'Cache-Control', 'public, max-age=60')
  return { query: q, hits }
})
