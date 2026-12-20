// GET /api/drupal/blog
// Query params: page (1-indexed), limit (default 10), tag

import type { DrupalBlogPost } from '~/types/drupal'
import { titleSlug } from '~/utils/title-slug'

const DRUPAL_PUBLIC_URL = process.env.DRUPAL_PUBLIC_URL || 'https://drupal.madsnorgaard.net'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = config.drupalBaseUrl
  const query = getQuery(event)

  const page = Math.max(1, Math.min(Number(query.page ?? 1) || 1, 1000))
  const limit = Math.max(1, Math.min(Number(query.limit ?? 10) || 10, 100))
  const offset = (page - 1) * limit

  const filters: string[] = ['filter[status]=1']
  if (query.tag && typeof query.tag === 'string') {
    filters.push(`filter[field_tags.name]=${encodeURIComponent(query.tag)}`)
  }

  const url = [
    `${base}/jsonapi/node/article`,
    '?include=field_tags,field_image',
    '&sort=-created',
    `&page[limit]=${limit}`,
    `&page[offset]=${offset}`,
    `&${filters.join('&')}`,
  ].join('')

  const data = await $fetch<any>(url, {
    headers: { Accept: 'application/vnd.api+json' },
  })

  const included = data?.included ?? []
  const total = data?.meta?.count ?? 0

  const posts = (data?.data ?? []).map((node: any): DrupalBlogPost => ({
    id: node.id,
    title: node.attributes?.title ?? '',
    teaser: node.attributes?.body?.summary || truncate(node.attributes?.body?.value ?? '', 200),
    body: node.attributes?.body?.processed ?? '',
    slug: titleSlug(node.attributes?.title ?? '') || node.id,
    date: node.attributes?.created ?? '',
    coverImage: resolveCover(node.relationships?.field_image?.data, included),
    readingMinutes: readingMinutes(node.attributes?.body?.value ?? ''),
    tags: resolveTags(node.relationships?.field_tags?.data ?? [], included),
    series: undefined,
  }))

  return { posts, total, page, limit }
})

function truncate(str: string, len: number) {
  const plain = str.replace(/<[^>]+>/g, '')
  return plain.length <= len ? plain : plain.slice(0, len).replace(/\s+\S*$/, '') + '…'
}

function resolveTags(refs: any[], included: any[]) {
  return refs.map((ref: any) => {
    const term = included.find((i: any) => i.type === ref.type && i.id === ref.id)
    return {
      id: ref.id,
      name: term?.attributes?.name ?? '',
      slug: term?.attributes?.path?.alias?.replace(/^\/tags\//, '') ?? term?.attributes?.name ?? ref.id,
    }
  })
}

function resolveCover(ref: any, included: any[]): DrupalBlogPost['coverImage'] {
  if (!ref) return undefined
  const file = included.find((i: any) => i.type === ref.type && i.id === ref.id)
  const url: string | undefined = file?.attributes?.uri?.url
  if (!url) return undefined
  return {
    id: file.id,
    url: url.startsWith('http') ? url : `${DRUPAL_PUBLIC_URL}${url}`,
    alt: ref.meta?.alt ?? '',
    width: ref.meta?.width,
    height: ref.meta?.height,
  }
}

function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
