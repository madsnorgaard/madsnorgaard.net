import { createHash } from 'node:crypto'
import { getRouteRules } from 'nitropack/runtime'

// Pages are cached, so a per-request nonce would be replayed to every visitor.
// Every inline script is the same for every request of a build instead, so the
// rendered page's own scripts are hashed and replace 'unsafe-inline'.

const INLINE_SCRIPT = /<script\b(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi
const SCRIPT_TYPE = /\btype=(["'])([^"']*)\1/i
const EXECUTABLE_TYPES = new Set(['', 'text/javascript', 'application/javascript', 'module', 'importmap'])
const EVENT_HANDLER = /\son[a-z]+=(["'])(.*?)\1/gi
const ENTITIES: Record<string, string> = { '&#39;': '\'', '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>' }

function sha256(source: string) {
  return `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`
}

function decodeAttribute(value: string) {
  return value.replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, entity => ENTITIES[entity] ?? entity)
}

function scriptSources(html: string) {
  const scripts = new Set<string>()
  for (const [, attributes, body] of html.matchAll(INLINE_SCRIPT)) {
    const type = (attributes.match(SCRIPT_TYPE)?.[2] ?? '').trim().toLowerCase()
    if (EXECUTABLE_TYPES.has(type) && body.trim()) scripts.add(sha256(body))
  }
  const handlers = new Set<string>()
  for (const [, , value] of html.matchAll(EVENT_HANDLER)) handlers.add(sha256(decodeAttribute(value)))
  return { scripts: [...scripts], handlers: [...handlers] }
}

function withScriptHashes(policy: string, html: string) {
  const { scripts, handlers } = scriptSources(html)
  return policy
    .split(';')
    .map((directive) => {
      const parts = directive.trim().split(/\s+/)
      if (parts[0] !== 'script-src') return directive.trim()
      const sources = parts.slice(1).filter(source => source !== '\'unsafe-inline\'')
      return ['script-src', ...sources, ...scripts, ...(handlers.length ? ['\'unsafe-hashes\'', ...handlers] : [])].join(' ')
    })
    .join('; ')
}

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    if (typeof response.body !== 'string' || !response.headers) return
    const configured = getRouteRules(event).headers?.['Content-Security-Policy']
    const policy = response.headers['content-security-policy'] ?? configured
    if (!policy) return
    response.headers['content-security-policy'] = withScriptHashes(policy, response.body)
  })
})
