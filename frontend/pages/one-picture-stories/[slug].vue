<template>
  <article v-if="post" class="post-page">
    <!-- Hero image (full-bleed) -->
    <div v-if="post.featuredImage?.src" class="post-page__hero theme-dark">
      <WpImage
        :image="post.featuredImage"
        eager
        sizes="(max-width: 1400px) 100vw, 1400px"
        class="post-page__image"
        :style="heroFrame"
      />
    </div>

    <!-- Content block -->
    <div class="post-page__body">
      <header class="post-page__header">
        <time v-if="post.date" class="post-page__date text-mono">{{ formatDate(post.date) }}</time>
        <h1 class="post-page__title">{{ post.title }}</h1>
      </header>

      <div
        v-if="post.content"
        class="post-page__content"
        v-html="post.content"
      />

      <!-- Taxonomy pills -->
      <div v-if="post.categories?.length || post.tags?.length" class="post-page__terms">
        <NuxtLink
          v-for="cat in post.categories"
          :key="'c' + cat.id"
          :to="`/category/${cat.slug}`"
          class="term-pill"
        >{{ cat.name }}</NuxtLink>
        <NuxtLink
          v-for="tag in post.tags"
          :key="'t' + tag.id"
          :to="`/tag/${tag.slug}`"
          class="term-pill term-pill--tag"
        >{{ tag.name }}</NuxtLink>
      </div>

      <dl v-if="exifFacts.length" class="post-page__exif">
        <div v-for="fact in exifFacts" :key="fact.label">
          <dt>{{ fact.label }}</dt>
          <dd>{{ fact.value }}</dd>
        </div>
      </dl>
    </div>

    <!-- Related one-picture stories -->
    <section v-if="relatedPosts.length" class="post-page__related container">
      <h2 class="post-page__related-heading"><NuxtLink to="/one-picture-stories">One picture stories</NuxtLink></h2>
      <div class="projects-grid">
        <PostCard
          v-for="rp in relatedPosts"
          :key="rp.id"
          class="reveal"
          :post="rp"
        />
      </div>
    </section>
  </article>
</template>

<script setup lang="ts">
const route = useRoute()
const { data: post, error: postError } = await useFetch<any>(`/api/wp/posts/${route.params.slug}`)

useHeroPreload(post.value?.featuredImage)

if (!post.value) {
  throw fetchFailure(postError.value, 'Post not found')
}

if (post.value.slug && post.value.slug !== route.params.slug) {
  await navigateTo(`/one-picture-stories/${post.value.slug}`, { redirectCode: 301, replace: true })
}

// Fetch related posts from the first category (exclude current post)
const firstCatSlug = post.value?.categories?.[0]?.slug || 'feature'
const { data: catData } = await useFetch<any>(`/api/wp/categories/${firstCatSlug}`, {
  query: { per_page: 4 },
})

useCacheGuard(() => !!catData.value?.posts?.length)

const relatedPosts = computed(() =>
  (catData.value?.posts ?? [])
    .filter((p: any) => p.id !== post.value?.id && p.featuredImage?.src)
    .slice(0, 3)
)

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const heroFrame = computed(() => {
  const { width, height } = post.value?.featuredImage ?? {}
  if (!width || !height) return undefined
  const ratio = width / height
  return { aspectRatio: `${width} / ${height}`, width: `min(100%, calc(82vh * ${ratio.toFixed(4)}))` }
})

const exifFacts = computed(() => {
  const exif = post.value?.featuredImage?.exif
  if (!exif) return []
  const taken = exif.takenAt
    ? new Date(exif.takenAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : null
  const settings = [exif.focalLength, exif.aperture, exif.shutter, exif.iso].filter(Boolean).join(' · ')
  return [
    { label: 'Taken', value: taken },
    { label: 'Camera', value: exif.camera },
    { label: 'Settings', value: settings },
  ].filter(f => f.value)
})

const _title = post.value?.title || 'Post'
const _desc = post.value?.summary || _title
const _img = post.value?.featuredImage?.src || ''

useHead({
  title: _title,
  meta: [
    { name: 'description',         content: _desc },
    { property: 'og:title',        content: _title },
    { property: 'og:description',  content: _desc },
    { property: 'og:image',        content: _img },
    { property: 'og:url',          content: `https://madsnorgaard.net/one-picture-stories/${post.value?.slug ?? route.params.slug}` },
    { property: 'og:type',         content: 'article' },
    { name: 'twitter:card',        content: 'summary_large_image' },
    { name: 'twitter:title',       content: _title },
    { name: 'twitter:description', content: _desc },
    { name: 'twitter:image',       content: _img },
  ],
})

const _taken = isoDateOrUndefined(post.value?.featuredImage?.exif?.takenAt)
const _imageId = `https://madsnorgaard.net/one-picture-stories/${post.value?.slug ?? route.params.slug}#photograph`

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: 'One picture stories', item: '/one-picture-stories' },
      { name: _title },
    ],
  }),
  ...(_img
    ? [defineImage({
        '@id': _imageId,
        url: _img,
        name: _title,
        caption: _desc,
        ...(post.value?.featuredImage?.width ? { width: post.value.featuredImage.width, height: post.value.featuredImage.height } : {}),
        ...(_taken ? { dateCreated: _taken } : {}),
        ...photoCredit(),
      })]
    : []),
  defineArticle({
    headline: _title,
    description: _desc,
    datePublished: post.value?.date,
    ...(_img ? { image: { '@id': _imageId } } : {}),
    author: { '@id': PHOTOGRAPHER['@id'] },
  }),
])
</script>

<style scoped>
.post-page__hero {
  display: flex;
  justify-content: center;
  padding: clamp(1.5rem, 4vw, 3.5rem) clamp(0rem, 4vw, 3.5rem);
  background: var(--color-bg);
}

.post-page__image {
  display: block;
  height: auto;
  object-fit: contain;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 16px 40px rgba(0, 0, 0, 0.4);
}

@media (prefers-reduced-motion: no-preference) {
  .post-page__image {
    animation: story-develop 1600ms var(--ease) both;
  }
}

@keyframes story-develop {
  from {
    opacity: 0;
    filter: brightness(1.8) contrast(0.6);
  }
}

.post-page__exif {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 1rem 1.5rem;
  margin: 2rem 0 0;
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-border);
}

.post-page__exif dt {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  margin-bottom: 0.25rem;
}

.post-page__exif dd {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.post-page__body {
  max-width: 640px;
  margin: 0 auto;
  padding: 2rem 1.5rem 2rem;
}

.post-page__header {
  margin-bottom: 1.5rem;
}

.post-page__date {
  font-size: 0.75rem;
  color: var(--color-muted);
  display: block;
  margin-bottom: 0.5rem;
}

.post-page__title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 4vw, 2.25rem);
  font-weight: 500;
  line-height: 1.2;
  margin: 0;
}

.post-page__content {
  color: var(--color-muted);
  font-size: 0.95rem;
  line-height: 1.75;
  margin-bottom: 1.5rem;
}

.post-page__content :deep(p) {
  margin: 0 0 1em;
}

.post-page__content :deep(p:last-child) {
  margin-bottom: 0;
}

.post-page__content :deep(a) {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

/* Body images - full-width within the column, consistent with other post types. */
.post-page__content :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 2rem auto;
  border-radius: 6px;
}

.post-page__content :deep(figure) {
  margin: 0;
}

.post-page__content :deep(figcaption) {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--color-muted);
  margin-top: 0.6rem;
  text-align: center;
}

/* Legacy WordPress gallery blocks (Gutenberg + Mauer Stills plugin):
   stack items in a single column. The plugin's flex-grid and absolute-
   positioned-image CSS is absent in the headless frontend, so its
   aspect-ratio padding box would otherwise leave empty gaps. */
.post-page__content :deep(.wp-block-gallery),
.post-page__content :deep(.blocks-gallery-grid) {
  display: block;
  list-style: none;
  margin: 0;
  padding: 0;
}

.post-page__content :deep(.blocks-gallery-item) {
  margin: 0;
}

.post-page__content :deep(.mauer-stills-img-box-wrapper),
.post-page__content :deep(.mauer-stills-img-box) {
  padding: 0 !important;
  width: auto !important;
  height: auto !important;
}

.post-page__terms {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 1.5rem;
}

.term-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.15em 0.5em;
  border: 1px solid var(--color-border);
  color: var(--color-muted);
  text-decoration: none;
  transition: all 150ms;
}

.term-pill:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.term-pill--tag {
  border-style: dashed;
}

/* Terminal-style metadata line */

/* Related stories section */
.post-page__related {
  padding-top: 2rem;
  padding-bottom: 3rem;
  border-top: 1px solid var(--color-border);
}

.post-page__related-heading {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 500;
  margin: 0 0 1.5rem;
}
</style>
