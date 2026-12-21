import type { PhotoExif } from '~/types/photo'

// Lab scanners write their own make and the scan time, so a scanned negative
// says nothing about when it was shot.
const FILM_SCANNERS = /\b(SP-?\d{3,4}|Frontier|Noritsu|Coolscan|Perfection V\d+|Imacon|Flextight|Plustek|OpticFilm)\b/i

// WordPress reads EXIF at upload time into media_details.image_meta. The
// capture time is the camera's local clock stored as if it were UTC, so it is
// formatted with UTC getters and never shifted into the server's timezone.
export function toPhotoExif(meta: any): PhotoExif | null {
  if (!meta || typeof meta !== 'object') return null

  const rawCamera = String(meta.camera ?? '').trim()
  const scanned = FILM_SCANNERS.test(rawCamera)
  const stamp = Number(meta.created_timestamp)
  const takenAt = !scanned && stamp > 0 ? new Date(stamp * 1000).toISOString() : null
  const camera = scanned ? 'Film, lab scan' : rawCamera || null
  const focal = Number(meta.focal_length)
  const aperture = Number(meta.aperture)
  const shutter = Number(meta.shutter_speed)
  const iso = Number(meta.iso)

  const exif: PhotoExif = {
    takenAt,
    year: takenAt ? new Date(takenAt).getUTCFullYear() : null,
    camera,
    focalLength: focal > 0 ? `${Math.round(focal)}mm` : null,
    aperture: aperture > 0 ? `f/${trimNumber(aperture)}` : null,
    shutter: shutter > 0 ? formatShutter(shutter) : null,
    iso: iso > 0 ? `ISO ${iso}` : null,
  }

  return exif.takenAt || exif.camera ? exif : null
}

function formatShutter(seconds: number): string {
  if (seconds >= 1) return `${trimNumber(seconds)}s`
  return `1/${Math.round(1 / seconds)}`
}

function trimNumber(n: number): string {
  return String(Math.round(n * 10) / 10)
}

export function yearSpan(exifs: Array<PhotoExif | null | undefined>): { from: number, to: number } | null {
  const years = exifs.map(e => e?.year).filter((y): y is number => typeof y === 'number')
  if (!years.length) return null
  return { from: Math.min(...years), to: Math.max(...years) }
}

export function cameras(exifs: Array<PhotoExif | null | undefined>): string[] {
  const counts = new Map<string, number>()
  for (const e of exifs) {
    if (e?.camera) counts.set(e.camera, (counts.get(e.camera) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name)
}

export async function fetchMediaExif(base: string, ids: number[]): Promise<Record<number, PhotoExif>> {
  const out: Record<number, PhotoExif> = {}
  const unique = [...new Set(ids)].filter(id => Number.isInteger(id) && id > 0)
  for (let i = 0; i < unique.length; i += 100) {
    const batch = unique.slice(i, i + 100)
    const media = await wpFetch<any[]>(
      `${base}/wp-json/wp/v2/media?include=${batch.join(',')}&per_page=100&_fields=id,media_details`
    )
    for (const m of Array.isArray(media) ? media : []) {
      const exif = toPhotoExif(m?.media_details?.image_meta)
      if (exif) out[m.id] = exif
    }
  }
  return out
}
