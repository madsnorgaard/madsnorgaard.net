<template>
  <article v-if="project" class="essay-page theme-dark">
    <header class="essay-hero">
      <div v-if="project.featuredImage?.src" class="essay-hero__image">
        <WpImage :image="project.featuredImage" sizes="100vw" eager />
      </div>
      <div class="essay-hero__text container">
        <NuxtLink to="/photography" class="essay-hero__back">All photography</NuxtLink>
        <h1 class="essay-hero__title">{{ project.title }}</h1>
        <dl class="essay-hero__facts">
          <div v-if="photographed">
            <dt>Photographed</dt>
            <dd>{{ photographed }}</dd>
          </div>
          <div v-else-if="project.date">
            <dt>Published</dt>
            <dd><time :datetime="project.date">{{ formatDate(project.date) }}</time></dd>
          </div>
          <div v-if="project.cameras?.length">
            <dt>{{ project.cameras.length > 1 ? 'Cameras' : 'Camera' }}</dt>
            <dd>{{ project.cameras.join(', ') }}</dd>
          </div>
          <div v-if="schemaImages.length">
            <dt>Frames</dt>
            <dd>{{ schemaImages.length }}</dd>
          </div>
          <div v-if="project.categories?.length">
            <dt>Filed under</dt>
            <dd>
              <template v-for="(cat, i) in project.categories" :key="cat.slug">
                <template v-if="i">, </template>
                <NuxtLink :to="`/photography?cat=${cat.slug}`">{{ cat.name }}</NuxtLink>
              </template>
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <div class="container container--reading">
      <NuxtLink
        v-if="project.wpSlug === 'cold-turkey-cape-town'"
        to="/photographs/cold-turkey-cape-town"
        class="ctct-cta"
      >
        <span class="ctct-cta__label">Enter the photo wall</span>
        <span class="ctct-cta__sub">Thousands of photographs. Find the night you were there.</span>
        <span class="ctct-cta__arrow" aria-hidden="true">→</span>
      </NuxtLink>
    </div>

    <!-- Content blocks: prose, images, and galleries in document order -->
    <ClientOnly>
      <template v-for="(block, i) in parsed.blocks" :key="i">
        <!-- Prose text -->
        <div
          v-if="block.type === 'prose'"
          class="project-detail__prose post-body"
          v-html="block.html"
        />

        <!-- Single inline image (full text-column width) -->
        <figure
          v-else-if="block.type === 'single-image'"
          class="project-detail__single reveal-develop"
          @click="openLightbox(block.imageIndex)"
        >
          <img
            :src="block.image.src"
            :srcset="block.image.srcset || undefined"
            :sizes="block.image.srcset ? '(max-width: 1024px) 100vw, 1024px' : undefined"
            :alt="block.image.alt"
            :width="block.image.width || undefined"
            :height="block.image.height || undefined"
            loading="lazy"
            decoding="async"
            class="project-detail__single-img"
          />
        </figure>

        <!-- Composite (2-3 images in flex row) -->
        <div
          v-else-if="block.type === 'composite'"
          class="project-detail__composite"
        >
          <div
            v-for="(img, j) in block.images"
            :key="j"
            class="composite__item reveal-develop"
            @click="openLightbox(block.startIndex + j)"
          >
            <img
              :src="img.src"
              :srcset="img.srcset || undefined"
              :sizes="img.srcset ? '(max-width: 1024px) 50vw, 512px' : undefined"
              :alt="img.alt"
              :width="img.width || undefined"
              :height="img.height || undefined"
              loading="lazy"
              decoding="async"
              class="composite__image"
            />
          </div>
        </div>

        <!-- Gallery grid (4+ images, full-bleed) -->
        <div
          v-else-if="block.type === 'gallery'"
          class="project-detail__gallery"
        >
          <div
            v-for="(img, j) in block.images"
            :key="j"
            class="gallery__item reveal-develop"
            @click="openLightbox(block.startIndex + j)"
          >
            <img
              :src="img.src"
              :srcset="img.srcset || undefined"
              :sizes="img.srcset ? '(max-width: 480px) 100vw, (max-width: 768px) 50vw, 33vw' : undefined"
              :alt="img.alt"
              :width="img.width || undefined"
              :height="img.height || undefined"
              loading="lazy"
              decoding="async"
              class="gallery__image"
            />
          </div>
        </div>
      </template>
    </ClientOnly>

    <nav v-if="nextEssay" class="essay-next" aria-label="Next essay">
      <NuxtLink :to="`/photography/${nextEssay.slug}`" class="essay-next__link">
        <span class="essay-next__image reveal-develop">
          <WpImage :image="nextEssay.featuredImage" sizes="100vw" :max-width="2048" />
        </span>
        <span class="essay-next__text container">
          <span class="essay-next__label">Next essay</span>
          <span class="essay-next__title">{{ nextEssay.title }}</span>
        </span>
      </NuxtLink>
    </nav>

    <!-- Lightbox overlay (shared component) -->
    <PhotoLightbox
      :images="lightboxImages"
      v-model:index="lightbox.index"
      v-model:active="lightbox.active"
    />
  </article>
</template>

<script setup lang="ts">
import type { PhotoExif } from '~/types/photo'
import { extractContentImages, photoCredit } from '~/utils/photo-credit'
import { formatDate, readingTime } from '~/composables/useContentMeta'

const route = useRoute()
const [{ data: project, error: projectError }, { data: essays }] = await Promise.all([
  useFetch<any>(`/api/wp/projects/${route.params.slug}`),
  useFetch<any>('/api/wp/projects', { query: { per_page: 24 } }),
])

if (!project.value) {
  throw fetchFailure(projectError.value, 'Project not found')
}

if (project.value.slug && project.value.slug !== route.params.slug) {
  await navigateTo(`/photography/${project.value.slug}`, { redirectCode: 301, replace: true })
}

// ─── Content types ──────────────────────────────────────────────

interface GalleryImage {
  /** Tile display source: the sized <img> from WP content, not the link target. */
  src: string
  /** WP-generated responsive candidates carried through from content ('' if none). */
  srcset: string
  /** The original file (gallery <a href>), shown in the lightbox. */
  full: string
  alt: string
  width: string
  height: string
  /** Size of the original file, when the gallery link states it. */
  fullSize: string
  mediaId: number | null
}

type ContentBlock =
  | { type: 'prose'; html: string }
  | { type: 'single-image'; image: GalleryImage; imageIndex: number }
  | { type: 'composite'; images: GalleryImage[]; startIndex: number }
  | { type: 'gallery'; images: GalleryImage[]; startIndex: number }

// ─── Parse content into ordered blocks ──────────────────────────

const parsed = computed<{ blocks: ContentBlock[]; allImages: GalleryImage[] }>(() => {
  if (!project.value?.content || !import.meta.client) {
    return { blocks: [], allImages: [] }
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(project.value.content, 'text/html')
  const blocks: ContentBlock[] = []
  const allImages: GalleryImage[] = []
  let proseBuffer = ''

  function flushProse() {
    if (proseBuffer.trim()) {
      blocks.push({ type: 'prose', html: proseBuffer })
      proseBuffer = ''
    }
  }

  function extractImages(container: Element): GalleryImage[] {
    const imgs: GalleryImage[] = []
    container.querySelectorAll('img').forEach(img => {
      const imgSrc = img.getAttribute('src') || ''
      if (!imgSrc) return
      const link = img.closest('a')
      const linkHref = link?.getAttribute('href') || ''
      const isImageUrl = /\.(jpe?g|png|gif|webp)(\?.*)?$/i.test(linkHref)
      const size = link?.getAttribute('data-size') || ''
      const [w, h] = size ? size.split('x') : [img.getAttribute('width') || '', img.getAttribute('height') || '']
      imgs.push({
        src: imgSrc,
        srcset: img.getAttribute('srcset') || '',
        full: isImageUrl ? linkHref : imgSrc,
        alt: img.getAttribute('alt') || '',
        width: w || '',
        height: h || '',
        fullSize: size,
        mediaId: Number(img.className.match(/wp-image-(\d+)/)?.[1]) || null,
      })
    })
    return imgs
  }

  const proseTags = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'BLOCKQUOTE'])

  for (const node of Array.from(doc.body.children)) {
    const el = node as Element
    const isFigure = el.tagName === 'FIGURE'
    const isWpImage = isFigure && el.classList.contains('wp-block-image')
    const isWpGallery = isFigure && el.classList.contains('wp-block-gallery')

    if (isWpImage || isWpGallery) {
      flushProse()
      const images = extractImages(el)
      if (images.length === 0) continue
      const startIndex = allImages.length
      allImages.push(...images)

      if (images.length === 1) {
        blocks.push({ type: 'single-image', image: images[0], imageIndex: startIndex })
      } else if (images.length <= 3) {
        blocks.push({ type: 'composite', images, startIndex })
      } else {
        blocks.push({ type: 'gallery', images, startIndex })
      }
    } else if (proseTags.has(el.tagName)) {
      const text = el.textContent?.trim()
      if (text) proseBuffer += el.outerHTML
    } else {
      const innerImages = extractImages(el)
      if (innerImages.length > 0) {
        flushProse()
        const startIndex = allImages.length
        allImages.push(...innerImages)
        if (innerImages.length === 1) {
          blocks.push({ type: 'single-image', image: innerImages[0], imageIndex: startIndex })
        } else if (innerImages.length <= 3) {
          blocks.push({ type: 'composite', images: innerImages, startIndex })
        } else {
          blocks.push({ type: 'gallery', images: innerImages, startIndex })
        }
      } else {
        const text = el.textContent?.trim()
        if (text) proseBuffer += el.outerHTML
      }
    }
  }

  flushProse()
  return { blocks, allImages }
})

// ─── Lightbox ───────────────────────────────────────────────────
// Nav, keyboard handling and scroll-lock live in <PhotoLightbox>.

const lightbox = reactive({
  active: false,
  index: 0,
})

// Lightbox gets the original file; srcset lets the browser fetch a smaller
// candidate when the viewport doesn't need full resolution.
const lightboxImages = computed(() =>
  parsed.value.allImages.map(img => ({
    src: img.full,
    srcset: img.srcset || undefined,
    alt: img.alt,
    width: img.fullSize ? img.width : '',
    height: img.fullSize ? img.height : '',
    meta: exifLine(img.mediaId ? project.value?.exif?.[img.mediaId] : null),
  }))
)

function exifLine(exif: PhotoExif | null | undefined): string | undefined {
  if (!exif) return undefined
  const taken = exif.takenAt
    ? new Date(exif.takenAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : null
  const parts = [taken, exif.camera, exif.focalLength, exif.aperture, exif.shutter, exif.iso].filter(Boolean)
  return parts.length ? parts.join(' · ') : undefined
}

const photographed = computed(() => {
  const span = project.value?.years
  if (!span) return ''
  return span.from === span.to ? `${span.from}` : `${span.from}-${span.to}`
})

useCacheGuard(() => !!essays.value?.projects?.length && !!project.value?.content)

const nextEssay = computed(() => {
  const list = (essays.value?.projects ?? []).filter((e: any) => e.featuredImage?.src)
  if (list.length < 2) return null
  const i = list.findIndex((e: any) => e.slug === project.value?.slug)
  return list[(i + 1) % list.length]
})

function openLightbox(index: number) {
  lightbox.index = index
  lightbox.active = true
}

// ─── SEO ────────────────────────────────────────────────────────

const _title = project.value?.title || 'Photography'
const _desc = project.value?.summary || `${_title}: documentary photographs by Mads Nørgaard`
const _img = project.value?.featuredImage?.src || ''
const _card = `https://madsnorgaard.net/og/photography/${project.value?.slug}.jpg`

useHead({
  // Name in the title so Google Images and the name + photographer queries
  // land here; titleTemplate off because the name is already in it.
  title: `${_title} - photographs by Mads Nørgaard`,
  titleTemplate: '%s',
  meta: [
    { name: 'description',         content: _desc },
    { property: 'og:title',        content: _title },
    { property: 'og:description',  content: _desc },
    { property: 'og:image',        content: _card },
    { property: 'og:image:type',   content: 'image/jpeg' },
    { property: 'og:image:width',  content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:url',          content: `https://madsnorgaard.net/photography/${project.value?.slug ?? route.params.slug}` },
    { property: 'og:type',         content: 'article' },
    { name: 'twitter:card',        content: 'summary_large_image' },
    { name: 'twitter:title',       content: _title },
    { name: 'twitter:description', content: _desc },
    { name: 'twitter:image',       content: _card },
  ],
})

// One ImageObject per photo, credited to the photographer. Parsed with a regex
// rather than the DOMParser gallery above so it is present in the server HTML.
const schemaImages = extractContentImages(
  project.value?.content ?? '',
  _img ? [{ url: _img, alt: project.value?.featuredImage?.alt || '' }] : [],
)

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: 'Photography', item: '/photography' },
      { name: _title },
    ],
  }),
  ...schemaImages.map(img => defineImage({
    url: img.url,
    name: img.alt || _title,
    caption: img.alt || _title,
    ...photoCredit(),
  })),
])
</script>

<style scoped>
.essay-page {
  background: var(--color-bg);
  color: var(--color-text);
  padding-bottom: 0;
}

.essay-hero__image {
  position: relative;
  height: clamp(22rem, 78svh, 58rem);
  overflow: hidden;
  background: var(--color-raised);
}

.essay-hero__image :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 50% 30%;
}

@media (prefers-reduced-motion: no-preference) {
  .essay-hero__image :deep(img) {
    animation: hero-settle 1400ms var(--ease) both;
  }

  @supports (animation-timeline: view()) {
    .essay-hero__image {
      animation: hero-recede linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 100%;
    }
  }
}

@keyframes hero-settle {
  from {
    transform: scale(1.06);
    filter: brightness(1.5) contrast(0.75);
  }
}

@keyframes hero-recede {
  to {
    opacity: 0.35;
    transform: translateY(12%);
  }
}

.essay-hero__text {
  position: relative;
  padding-top: 3rem;
  padding-bottom: 3rem;
}

.essay-hero__back {
  display: inline-block;
  margin-bottom: 1.5rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  border-bottom: 1px solid var(--color-border);
  transition: color 150ms var(--ease), border-color 150ms var(--ease);
}

.essay-hero__back:hover {
  color: var(--color-text);
  border-color: var(--color-text);
}

.essay-hero__title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 6vw, 5.5rem);
  font-weight: 400;
  line-height: 0.98;
  letter-spacing: -0.03em;
  max-width: 18ch;
  margin: 0 0 2.5rem;
}

.essay-hero__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1.25rem 1.5rem;
  margin: 0;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
}

.essay-hero__facts dt {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  margin-bottom: 0.25rem;
}

.essay-hero__facts dd {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.essay-hero__facts dd a {
  border-bottom: 1px solid var(--color-border);
  transition: border-color 150ms var(--ease);
}

.essay-hero__facts dd a:hover {
  border-color: var(--color-text);
}

.essay-next {
  margin-top: 6rem;
}

.essay-next__link {
  position: relative;
  display: block;
  color: #EFE9DE;
}

.essay-next__image {
  display: block;
  height: clamp(18rem, 55svh, 36rem);
  overflow: hidden;
}

.essay-next__image :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.55);
  transition: filter 600ms var(--ease), transform 900ms var(--ease);
}

.essay-next__link:hover .essay-next__image :deep(img),
.essay-next__link:focus-visible .essay-next__image :deep(img) {
  filter: brightness(0.75);
  transform: scale(1.02);
}

.essay-next__text {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-bottom: 3rem;
}

.essay-next__label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  opacity: 0.8;
}

.essay-next__title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 5vw, 4rem);
  line-height: 1;
  letter-spacing: -0.025em;
  max-width: 20ch;
}

/* ─── Cold Turkey: funnel CTA into the photo wall ───────────── */

.ctct-cta {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 3rem;
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--color-accent);
  background: var(--color-accent-dim);
  text-decoration: none;
  transition: background 160ms ease;
}
.ctct-cta:hover { background: rgba(208, 36, 62, 0.22); }

.ctct-cta__label {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--color-accent);
}
.ctct-cta__sub {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}
.ctct-cta__arrow {
  margin-left: auto;
  color: var(--color-accent);
  font-size: 1.2rem;
}

@media (max-width: 560px) {
  .ctct-cta { flex-wrap: wrap; gap: 0.35rem; }
  .ctct-cta__arrow { margin-left: 0; }
}

/* ─── Prose (reading width, matches writing page) ───────────── */

.project-detail__prose {
  max-width: 42rem;
  margin: 0 auto;
  padding: 0 1.5rem 1.5rem;
  font-size: 1.0625rem;
  line-height: 1.75;
  color: var(--color-muted);
}

.project-detail__prose :deep(h2) {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 500;
  color: var(--color-text);
  margin-top: 2.5rem;
  margin-bottom: 0.75rem;
}

.project-detail__prose :deep(h3) {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text);
  margin-top: 2rem;
  margin-bottom: 0.5rem;
}

.project-detail__prose :deep(p) {
  margin-bottom: 1.5rem;
}

.project-detail__prose :deep(p:last-child) {
  margin-bottom: 0;
}

.project-detail__prose :deep(a) {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.project-detail__prose :deep(ul),
.project-detail__prose :deep(ol) {
  padding-left: 1.5em;
  margin: 0 0 1em;
}

.project-detail__prose :deep(blockquote) {
  border-left: 3px solid var(--color-accent);
  padding-left: 1.5rem;
  margin-left: 0;
  color: var(--color-muted);
  font-style: italic;
}

/* ─── Single inline image (text-column width) ────────────────── */

.project-detail__single {
  max-width: 64rem;
  margin: 1rem auto 2rem;
  padding: 0 1rem;
  cursor: pointer;
}

.project-detail__single-img {
  width: 100%;
  height: auto;
  object-fit: contain;
  display: block;
  transition: filter 250ms ease;
}

.project-detail__single:hover .project-detail__single-img {
  filter: brightness(1.08);
}

/* ─── Composite (2-3 images, flex row at text width) ─────────── */

.project-detail__composite {
  max-width: 64rem;
  margin: 1rem auto 2rem;
  padding: 0 1rem;
  display: flex;
  gap: 3px;
}

.composite__item {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  cursor: pointer;
  aspect-ratio: 3 / 2;
  background: var(--color-surface);
}

.composite__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 400ms ease, filter 250ms ease;
}

.composite__item:hover .composite__image {
  transform: scale(1.04);
  filter: brightness(1.12);
}

/* ─── Gallery (full-bleed grid, 4+ images) ───────────────────── */

.project-detail__gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 0 4px;
  width: 100%;
  margin: 3rem 0;
}

@media (max-width: 768px) {
  .project-detail__gallery {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .project-detail__gallery {
    grid-template-columns: 1fr;
    gap: 2px;
  }
}

.gallery__item {
  position: relative;
  overflow: hidden;
  cursor: pointer;
  background: var(--color-surface);
}

.gallery__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 400ms ease, filter 250ms ease;
}

.gallery__item:hover .gallery__image {
  transform: scale(1.04);
  filter: brightness(1.12);
}

@media (max-width: 640px) {
  .project-detail__single,
  .project-detail__composite {
    padding: 0 0.75rem;
  }
}
</style>
