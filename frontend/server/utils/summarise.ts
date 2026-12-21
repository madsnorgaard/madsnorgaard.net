const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '-', mdash: '-', hellip: '…' }

function decode(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
}

function plain(html: string) {
  return decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

/**
 * A plain-text summary of an HTML body: the opening paragraphs, so headings
 * and tables of contents stay out, cut at a word boundary.
 */
export function summarise(html: string, length = 200): string {
  const paragraphs = [...html.matchAll(/<p[\s>][\s\S]*?<\/p>/gi)].map(m => plain(m[0])).filter(Boolean)
  const text = paragraphs.length ? paragraphs.join(' ') : plain(html)
  if (text.length <= length) return text
  return `${text.slice(0, length).replace(/\s+\S*$/, '').replace(/[,;:.\s-]+$/, '')}…`
}
