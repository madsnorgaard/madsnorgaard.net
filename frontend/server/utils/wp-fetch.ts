/**
 * Shared WordPress REST API fetch utilities.
 *
 * Used by all server-side API routes that call the photo.madsnorgaard.net
 * WP REST API. The browser never contacts WordPress directly - these
 * utilities are server-only.
 */

interface WpResponse {
  data: unknown
  total: number
  totalPages: number
}

/**
 * GET a WP REST URL. Resolves to null on any failure: a 4xx/5xx body (rate
 * limit, WAF page) is still JSON-ish, and treating it as data would poison
 * every consumer downstream.
 *
 * Handles a common quirk where WP prepends PHP warnings/notices before the
 * JSON body, and sends X-Internal-Token when configured to bypass the
 * per-IP rate limit for server-to-server calls.
 */
async function fetchWp(url: string): Promise<WpResponse | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' }
    const token = process.env.PHOTO_API_INTERNAL_TOKEN || ''
    if (token) {
      headers['X-Internal-Token'] = token
    }

    const resp = await fetch(url, { headers })
    if (!resp.ok) return null
    const text = await resp.text()
    const start = text.search(/[\[{]/)
    if (start === -1) return null
    return {
      data: JSON.parse(text.slice(start)),
      total: Number(resp.headers.get('X-WP-Total') ?? 0),
      totalPages: Number(resp.headers.get('X-WP-TotalPages') ?? 0),
    }
  } catch {
    return null
  }
}

/**
 * Upstream responses are cached per URL and served stale while a fresh copy
 * loads. Failures are never stored, so a WP outage or rate limit keeps
 * serving the last good answer instead of caching an empty one; the API
 * routes on top stay uncached and are cheap to recompute.
 */
const cachedWp = defineCachedFunction(fetchWp, {
  name: 'wp-upstream',
  maxAge: 120,
  swr: true,
  validate: (entry: { value?: WpResponse | null }) => !!entry.value,
})

interface WpFetchOptions {
  /** Live data (event wall reactions, notes) must not be served stale. */
  fresh?: boolean
}

export async function wpFetch<T>(url: string, opts: WpFetchOptions = {}): Promise<T | null> {
  const resp = opts.fresh ? await fetchWp(url) : await cachedWp(url)
  return (resp?.data ?? null) as T | null
}

/**
 * Fetch JSON and also return the total count and page count from
 * WP REST API pagination headers.
 */
export async function wpFetchWithHeaders<T>(
  url: string,
  opts: WpFetchOptions = {},
): Promise<{ data: T | null; total: number; totalPages: number }> {
  const resp = opts.fresh ? await fetchWp(url) : await cachedWp(url)
  if (!resp) return { data: null, total: 0, totalPages: 0 }
  return { data: resp.data as T, total: resp.total, totalPages: resp.totalPages }
}

/**
 * POST JSON to the WordPress REST API (server-to-server only).
 *
 * Used for the event-archive reaction write routes. Always sends the
 * X-Internal-Token header: those routes' permission_callback requires it,
 * and browsers can never reach them directly (CORS is GET/OPTIONS only).
 * Returns null on any error so callers degrade gracefully.
 */
export async function wpPost<T>(url: string, body: unknown): Promise<T | null> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    }

    const token = process.env.PHOTO_API_INTERNAL_TOKEN || ''
    if (token) {
      headers['X-Internal-Token'] = token
    }

    const resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body ?? {}),
    })
    if (!resp.ok) return null
    const text = await resp.text()
    const start = text.search(/[\[{]/)
    if (start === -1) return null
    return JSON.parse(text.slice(start)) as T
  } catch {
    return null
  }
}

/**
 * Decode common HTML entities found in WP REST API responses.
 */
export function decodeEntities(str: string): string {
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, '-')
    .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c)))
}

/**
 * Strip HTML tags and decode entities. Useful for excerpts/captions.
 */
export function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<[^>]+>/g, '')
      .replace(/\s*read more\s*$/i, '')
  ).trim()
}

/**
 * Hydrate legacy "Mauer Stills" gallery images in WP rendered content.
 *
 * That gallery plugin emits <img> tags carrying only a `data-id` (the WP
 * attachment ID) and no `src` - it filled the src in client-side at runtime.
 * In the headless frontend that plugin JS never runs, so the images render
 * empty. This resolves each data-id to its real source_url via the WP media
 * REST API and injects the src/alt attributes server-side.
 *
 * Returns the html unchanged when there are no such images or the media
 * lookup fails (degrades gracefully rather than throwing).
 */
export async function hydrateGalleryImages(html: string, base: string): Promise<string> {
  if (!html) return html

  const imgRe = /<img\b[^>]*>/gi

  // Collect attachment IDs from <img> tags that have a data-id but no src.
  const ids = new Set<number>()
  for (const tag of html.match(imgRe) ?? []) {
    if (/\bsrc\s*=/i.test(tag)) continue
    const m = tag.match(/\bdata-id\s*=\s*["']?(\d+)/i)
    if (m) ids.add(Number(m[1]))
  }
  if (ids.size === 0) return html

  // Batch-resolve the IDs to source URLs in a single REST call.
  const media = await wpFetch<any[]>(
    `${base}/wp-json/wp/v2/media?include=${[...ids].join(',')}&per_page=100&_fields=id,source_url,alt_text,media_details`
  )
  if (!media?.length) return html

  const byId = new Map<number, { src: string; srcset: string; alt: string }>()
  for (const m of media) {
    if (m?.id && m?.source_url) {
      // These galleries render inside the 42rem article column, so 1024px
      // candidates suffice; the original only serves DPR>1.5 fallback cases.
      const variants = extractVariants(m).filter((v) => v.width <= 1024)
      const src = variants.length ? variants[variants.length - 1].url : m.source_url
      const srcset = variants.length > 1 ? variants.map((v) => `${v.url} ${v.width}w`).join(', ') : ''
      byId.set(Number(m.id), { src, srcset, alt: m.alt_text || '' })
    }
  }
  if (byId.size === 0) return html

  // Inject src (+ srcset + alt + lazy loading) into each matching img tag.
  return html.replace(imgRe, (tag) => {
    if (/\bsrc\s*=/i.test(tag)) return tag
    const m = tag.match(/\bdata-id\s*=\s*["']?(\d+)/i)
    const info = m && byId.get(Number(m[1]))
    if (!info) return tag
    const srcsetAttr = info.srcset
      ? ` srcset="${escapeAttr(info.srcset)}" sizes="(max-width: 719px) 100vw, 672px"`
      : ''
    const altAttr = /\balt\s*=/i.test(tag) ? '' : ` alt="${escapeAttr(info.alt)}"`
    const loadingAttr = /\bloading\s*=/i.test(tag) ? '' : ' loading="lazy"'
    return tag.replace(/^<img\b/i, `<img src="${escapeAttr(info.src)}"${srcsetAttr}${altAttr}${loadingAttr} decoding="async"`)
  })
}

function escapeAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Validate a URL slug: lowercase alphanumeric and hyphens only.
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]*$/.test(slug)
}

/**
 * Clamp an integer to a range.
 */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.floor(n)))
}

/** For a WP call that failed, as opposed to one that found nothing. */
export function wpUnavailable() {
  return createError({ statusCode: 502, statusMessage: 'Photo archive unavailable' })
}
