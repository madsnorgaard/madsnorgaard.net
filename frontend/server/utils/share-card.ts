// 1200x630 share cards in the site's own type: Newsreader titles, Plex Sans and
// Plex Mono for the small print. Paper for writing, darkroom for photographs.
// Satori only decodes JPEG and PNG, so images are fetched here and inlined.

import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { loadOgFonts } from './og-fonts'

export interface ShareCard {
  eyebrow: string
  title: string
  footer?: string
  imageUrl?: string | null
  theme?: 'paper' | 'darkroom'
  /**
   * resvg's PNG of a photograph is ~700 KB. JPEG brings it near 80 KB;
   * 'png-small' stays PNG for URLs that must, quantised to a palette.
   */
  format?: 'png' | 'png-small' | 'jpeg'
}

const THEMES = {
  paper: { bg: '#F4F1EA', text: '#1F1B16', muted: '#5C5348', faint: '#73695D', rule: 'rgba(31,27,22,0.14)', accent: '#A81F33', well: '#ECE7DD' },
  darkroom: { bg: '#141311', text: '#EFE9DE', muted: '#B5AC9F', faint: '#8C8478', rule: 'rgba(239,233,222,0.14)', accent: '#E0485C', well: '#1C1A18' },
}

let cardFonts: Array<{ name: string, data: ArrayBuffer, weight: 400 | 500 | 700, style: 'normal' }> | null = null

async function loadCardFonts() {
  if (cardFonts) return cardFonts
  const storage = useStorage('assets:server')
  const [serif, sans, sansMedium] = await Promise.all([
    storage.getItemRaw('fonts/Newsreader-Regular.woff'),
    storage.getItemRaw('fonts/IBMPlexSans-Regular.woff'),
    storage.getItemRaw('fonts/IBMPlexSans-Medium.woff'),
  ])
  if (!serif || !sans || !sansMedium) throw new Error('Share-card fonts missing from server assets')
  const mono = await loadOgFonts()
  cardFonts = [
    { name: 'Newsreader', data: toArrayBuffer(serif), weight: 400, style: 'normal' },
    { name: 'Plex Sans', data: toArrayBuffer(sans), weight: 400, style: 'normal' },
    { name: 'Plex Sans', data: toArrayBuffer(sansMedium), weight: 500, style: 'normal' },
    { name: 'Plex Mono', data: mono.regular, weight: 400, style: 'normal' },
  ]
  return cardFonts
}

function toArrayBuffer(input: unknown): ArrayBuffer {
  if (input instanceof ArrayBuffer) return input
  const bytes = input instanceof Uint8Array ? input : Uint8Array.from(input as Uint8Array)
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

async function inlineImage(url: string | null | undefined): Promise<string | null> {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return null
    const type = res.headers.get('content-type') ?? ''
    if (!/image\/(jpeg|png)/.test(type)) return null
    const bytes = Buffer.from(await res.arrayBuffer())
    if (bytes.byteLength > 6_000_000) return null
    return `data:${type.split(';')[0]};base64,${bytes.toString('base64')}`
  }
  catch {
    return null
  }
}

function titleSize(title: string, hasImage: boolean): number {
  const room = hasImage ? 0.62 : 1
  const length = title.length / room
  if (length < 40) return 76
  if (length < 70) return 64
  if (length < 110) return 54
  return 46
}

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
})

export async function renderShareCard(card: ShareCard): Promise<Buffer> {
  const t = THEMES[card.theme ?? 'paper']
  const [fonts, image] = await Promise.all([loadCardFonts(), inlineImage(card.imageUrl)])

  const text = el('div', {
    flexDirection: 'column',
    justifyContent: 'space-between',
    flex: 1,
    padding: '64px 64px 56px',
  }, [
    el('div', { fontFamily: 'Plex Mono', fontSize: 22, color: t.faint }, card.eyebrow),
    el('div', {
      fontFamily: 'Newsreader',
      fontSize: titleSize(card.title, Boolean(image)),
      lineHeight: 1.08,
      letterSpacing: '-0.02em',
      color: t.text,
    }, card.title),
    el('div', {
      justifyContent: 'space-between',
      alignItems: 'baseline',
      borderTop: `1px solid ${t.rule}`,
      paddingTop: 24,
      fontFamily: 'Plex Sans',
      fontSize: 24,
      color: t.muted,
    }, [
      el('span', { fontWeight: 500, color: t.text }, 'Mads Nørgaard'),
      el('span', {}, card.footer ?? 'madsnorgaard.net'),
    ]),
  ])

  const children: unknown[] = [text]
  if (image) {
    children.push(el('div', { width: 460, height: 630, flexShrink: 0, background: t.well }, [
      { type: 'img', props: { src: image, width: 460, height: 630, style: { width: 460, height: 630, objectFit: 'cover' } } },
    ]))
  }

  const svg = await satori(
    el('div', { width: 1200, height: 630, background: t.bg }, children) as any,
    { width: 1200, height: 630, fonts },
  )
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
}

async function compress(png: Buffer, format: 'png-small' | 'jpeg'): Promise<Buffer | null> {
  try {
    const { default: sharp } = await import('sharp')
    return format === 'jpeg'
      ? await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer()
      : await sharp(png).png({ palette: true, quality: 90, effort: 8 }).toBuffer()
  }
  catch {
    return null
  }
}

export async function sendShareCard(event: Parameters<typeof setHeader>[0], card: ShareCard) {
  const png = await renderShareCard(card)
  const format = card.format ?? 'png'
  const small = format === 'png' ? null : await compress(png, format)
  setHeader(event, 'Content-Type', small && format === 'jpeg' ? 'image/jpeg' : 'image/png')
  setHeader(event, 'Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
  return small ?? png
}
