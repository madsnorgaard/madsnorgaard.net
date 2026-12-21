import type { PhotoImages, FeaturedImage, WpImageVariant } from '~/types/photo'

export interface SrcsetAttrs {
  src: string
  srcset?: string
  width?: number
  height?: number
}

/**
 * Build img attributes from WP size variants, optionally capped at maxWidth
 * (grids don't need the original). Always keeps at least the smallest
 * candidate; `src` is the largest allowed one as the no-srcset fallback.
 */
export function buildSrcset(
  variants: WpImageVariant[] | undefined,
  maxWidth?: number,
): SrcsetAttrs | null {
  if (!variants?.length) return null
  let list = maxWidth ? variants.filter((v) => v.width <= maxWidth) : variants
  if (!list.length) list = [variants[0]]
  const largest = list[list.length - 1]
  return {
    src: largest.url,
    srcset: list.length > 1 ? list.map((v) => `${v.url} ${v.width}w`).join(', ') : undefined,
    width: largest.width,
    height: largest.height || undefined,
  }
}

/**
 * Degrade path for API payloads cached before `variants` existed: pick a
 * single flat-field URL. No widths known, so no srcset.
 */
export function fallbackSrc(
  img: PhotoImages | FeaturedImage | null | undefined,
  prefer: 'small' | 'large' = 'small',
): string {
  if (!img) return ''
  const p = img as any
  return prefer === 'small'
    ? (p.medium ?? p.large ?? p.src ?? p.full ?? '')
    : (p.large ?? p.full ?? p.src ?? p.medium ?? '')
}
