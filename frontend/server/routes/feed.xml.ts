import { isChangelogTag } from '~/utils/changelog'
import type { DrupalBlogPost } from '~/types/drupal'

const SITE = 'https://madsnorgaard.net'

export default defineEventHandler(async (event) => {
  const data = await event.$fetch<{ posts: DrupalBlogPost[] }>('/api/drupal/blog', {
    query: { page: 1, limit: 30 },
  }).catch(() => null)
  if (!data) throw createError({ statusCode: 503, statusMessage: 'Writing feed temporarily unavailable' })

  const posts = data.posts
    .filter(post => !post.tags?.some(tag => isChangelogTag(tag.name)))
    .slice(0, 20)

  const items = posts.map((post) => {
    const url = `${SITE}/writing/${post.slug}`
    const categories = (post.tags ?? []).map(tag => `      <category>${escapeXml(tag.name)}</category>`).join('\n')
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="false">${escapeXml(post.id)}</guid>`,
      `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(post.teaser ?? '')}</description>`,
      post.body ? `      <content:encoded><![CDATA[${absolutise(post.body).replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>` : '',
      categories,
      '    </item>',
    ].filter(Boolean).join('\n')
  })

  const lastBuild = posts[0]?.date ? new Date(posts[0].date).toUTCString() : new Date().toUTCString()

  setResponseHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=900, s-maxage=900')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Mads Nørgaard: Writing</title>
    <link>${SITE}/writing</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Notes on Drupal, Nuxt, self-hosted infrastructure, civic tech and documentary photography</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`
})

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function absolutise(html: string): string {
  return html.replace(/(src|href)="\/(?!\/)/g, `$1="${SITE}/`)
}
