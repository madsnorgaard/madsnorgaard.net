import type { H3Event } from 'h3'
import type { SearchHit, SearchKind } from '~/types/search'
import { LAB_EXPERIMENTS } from '~/utils/lab-experiments'
import { isChangelogTag } from '~/utils/changelog'

interface Doc extends SearchHit {
  fields: { title: string, tags: string, body: string }
  weight: number
}

const TTL = 10 * 60_000
const PARTIAL_TTL = 30_000
let cached: { at: number, docs: Doc[], ttl: number } | null = null
let building: Promise<{ docs: Doc[], complete: boolean }> | null = null

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/å/g, 'aa')
    .normalize('NFKD').replace(/[\u0300-\u036F]/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function doc(kind: SearchKind, title: string, url: string, snippet: string, tags: string[] = [], body = '', meta?: string, weight = 1): Doc {
  return {
    weight,
    kind,
    title,
    url,
    snippet: snippet.slice(0, 180),
    meta,
    fields: { title: normalise(title), tags: normalise(tags.join(' ')), body: normalise(`${snippet} ${body}`) },
  }
}

async function build(event: H3Event): Promise<{ docs: Doc[], complete: boolean }> {
  const get = <T>(url: string, query?: Record<string, unknown>) =>
    event.$fetch<T>(url, { query }).catch(() => null)

  const [blog, essays, stories, projects] = await Promise.all([
    get<any>('/api/drupal/blog', { page: 1, limit: 100 }),
    get<any>('/api/wp/projects', { per_page: 24 }),
    get<any[]>('/api/wp/stories'),
    get<any[]>('/api/drupal/projects'),
  ])

  const complete = !!blog && !!essays && !!stories && !!projects
  const docs: Doc[] = []

  for (const post of blog?.posts ?? []) {
    const year = post.date ? new Date(post.date).getFullYear() : undefined
    const tags: string[] = (post.tags ?? []).map((t: any) => t.name)
    const commitLog = tags.some(isChangelogTag)
    docs.push(doc('Writing', post.title, `/writing/${post.slug}`, post.teaser ?? '', tags, post.body ?? '', year ? String(year) : undefined, commitLog ? 0.4 : 1))
  }
  for (const essay of essays?.projects ?? []) {
    const year = essay.featuredImage?.exif?.year
    docs.push(doc('Photography', essay.title, `/photography/${essay.slug}`, essay.excerpt ?? '', (essay.categories ?? []).map((c: any) => c.name), '', year ? String(year) : undefined))
  }
  for (const story of stories ?? []) {
    docs.push(doc('One picture', story.title, `/one-picture-stories/${story.slug}`, story.caption ?? ''))
  }
  for (const project of projects ?? []) {
    docs.push(doc('Project', project.title, '/projects', project.tagline ?? '', (project.technologies ?? []).map((t: any) => t.name), project.description ?? ''))
  }
  for (const lab of LAB_EXPERIMENTS) {
    docs.push(doc('Lab', lab.title, lab.to, lab.desc, ['lab', 'experiment', 'maths']))
  }
  docs.push(
    doc('Page', 'Curriculum Vitae', '/curriculum-vitae', 'Work history, skills and experience', ['resume', 'cv', 'experience', 'hire']),
    doc('Page', 'What I work with', '/what-i-work-with', 'The tools, hardware and services I work with', ['uses', 'tools', 'setup']),
    doc('Page', 'Cold Turkey wall', '/photographs/cold-turkey-cape-town', 'Every photograph from the Cold Turkey nights in Cape Town, 2008-2013', ['party', 'music', 'event', 'cape town']),
  )

  return { docs, complete }
}

export async function searchIndex(event: H3Event): Promise<Doc[]> {
  if (cached && Date.now() - cached.at < cached.ttl) return cached.docs
  building ??= build(event).finally(() => { building = null })
  const { docs, complete } = await building
  if (complete || !cached) cached = { at: Date.now(), docs, ttl: complete ? TTL : PARTIAL_TTL }
  else cached = { ...cached, at: Date.now(), ttl: PARTIAL_TTL }
  return cached.docs
}

export function rank(docs: Doc[], query: string, limit = 12): SearchHit[] {
  const terms = normalise(query).split(' ').filter(Boolean)
  if (!terms.length) return []

  const scored: Array<{ hit: SearchHit, score: number }> = []
  for (const d of docs) {
    let score = 0
    let matchedAll = true
    for (const term of terms) {
      const wordStart = new RegExp(`(^| )${term}`)
      let best = 0
      if (wordStart.test(d.fields.title)) best = 10
      else if (d.fields.title.includes(term)) best = 6
      else if (wordStart.test(d.fields.tags)) best = 4
      else if (wordStart.test(d.fields.body)) best = 2
      else if (term.length > 3 && d.fields.body.includes(term)) best = 1
      if (!best) { matchedAll = false; break }
      score += best
    }
    if (!matchedAll) continue
    if (d.fields.title === terms.join(' ')) score += 20
    const { fields, weight, ...hit } = d
    scored.push({ hit, score: score * weight })
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map(s => s.hit)
}
