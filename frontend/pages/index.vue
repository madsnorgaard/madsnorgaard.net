<template>
  <div class="home">
    <section class="home-hero">
      <div class="home-hero__text">
        <h1 class="home-hero__name enter" style="--i: 0">Mads<br>Nørgaard</h1>
        <p class="home-hero__role enter" style="--i: 1">Developer and documentary photographer</p>
        <p class="home-hero__intro enter" style="--i: 2">{{ about?.intro ?? 'Self-taught senior developer and DevOps engineer. 15 years building on Drupal, PHP, Docker, and Linux. Currently at Eksponent. Also volunteering for South African History Online since 2018. Documentary photographer.' }}</p>
        <p class="home-hero__actions enter" style="--i: 3">
          <NuxtLink to="/curriculum-vitae" class="home-hero__action home-hero__action--primary">Read the CV</NuxtLink>
          <NuxtLink to="/photography" class="home-hero__action">See the photographs</NuxtLink>
        </p>
      </div>

      <div v-if="stories?.length" class="home-hero__darkroom theme-dark">
        <OnePictureStory :stories="stories" class="home-hero__print enter" style="--i: 2" />
      </div>
    </section>

    <section v-if="essaysWithImages.length" class="home-essays container">
      <header class="home-head reveal">
        <h2 class="home-head__title">Photography</h2>
        <p class="home-head__lede">
          Documentary work from South Africa, Denmark and beyond<template v-if="essays?.total">, {{ essays.total }} essays</template>
        </p>
        <NuxtLink to="/photography" class="home-head__more">All photography</NuxtLink>
      </header>

      <div class="essay-grid">
        <NuxtLink
          v-for="(essay, i) in essaysWithImages"
          :key="essay.id"
          :to="`/photography/${essay.slug}`"
          class="essay"
          :class="`essay--${i}`"
        >
          <div class="essay__image reveal-develop">
            <WpImage
              :image="essay.featuredImage"
              :max-width="i === 0 ? undefined : 1024"
              :sizes="i === 0 ? '(max-width: 760px) 100vw, 60vw' : '(max-width: 760px) 100vw, 30vw'"
            />
          </div>
          <p class="essay__meta reveal">{{ essay.categories?.[0]?.name ?? 'Photo essay' }}<template v-if="essay.featuredImage?.exif?.year">, {{ essay.featuredImage.exif.year }}</template></p>
          <h3 class="essay__title reveal">{{ essay.title }}</h3>
        </NuxtLink>
      </div>
    </section>

    <section class="home-split container">
      <aside class="home-split__now">
        <StatusBlock :status="status" :focus="about?.currentFocus" />
      </aside>

      <div class="home-split__writing">
        <header class="home-head reveal">
          <h2 class="home-head__title">Writing</h2>
          <NuxtLink to="/writing" class="home-head__more">All writing</NuxtLink>
        </header>

        <ol v-if="posts?.posts?.length" class="writing-list">
          <li
            v-for="(post, i) in posts.posts.slice(0, 4)"
            :key="post.id"
            class="writing-item reveal"
            :class="{ 'writing-item--lead': i === 0 }"
          >
            <NuxtLink
              v-if="i === 0 && post.coverImage"
              :to="`/writing/${post.slug}`"
              class="writing-item__cover"
              :style="{ viewTransitionName: `cover-${post.slug}` }"
              tabindex="-1"
              aria-hidden="true"
            >
              <NuxtImg
                :src="post.coverImage.url"
                alt=""
                width="1200"
                height="630"
                sizes="xs:100vw md:760px"
                format="webp"
                fit="cover"
                loading="lazy"
              />
            </NuxtLink>
            <time class="writing-item__date" :datetime="post.date">{{ formatDate(post.date) }}<template v-if="i === 0 && post.readingMinutes">, {{ post.readingMinutes }} min read</template></time>
            <h3 class="writing-item__title">
              <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
            </h3>
            <p v-if="i === 0 && post.teaser" class="writing-item__teaser">{{ post.teaser }}</p>
          </li>
        </ol>
        <p v-else class="home-empty">No posts yet</p>
      </div>
    </section>

    <section class="home-work container">
      <header class="home-head reveal">
        <h2 class="home-head__title">Selected work</h2>
        <NuxtLink to="/projects" class="home-head__more">All projects</NuxtLink>
      </header>

      <div v-if="projects?.length" class="work">
        <ol class="work-list">
          <li
            v-for="(project, i) in projects"
            :key="project.id"
            class="work-row reveal"
            :class="{ 'is-active': i === activeProject }"
          >
            <component
              :is="project.liveUrl ? 'a' : NuxtLink"
              v-bind="project.liveUrl ? { href: project.liveUrl, target: '_blank', rel: 'noopener noreferrer' } : { to: '/projects' }"
              class="work-row__link"
              @mouseenter="activate(i)"
              @focus="activate(i)"
            >
              <span class="work-row__index">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="work-row__body">
                <span class="work-row__meta">{{ categoryLabel(project.category) }}<template v-if="project.liveUrl"> · {{ hostOf(project.liveUrl) }}</template></span>
                <span class="work-row__title">{{ project.title }}</span>
                <span class="work-row__tagline">{{ project.tagline }}</span>
                <span v-if="project.technologies?.length" class="work-row__tech">
                  {{ project.technologies.slice(0, 4).map((t: any) => t.name).join(', ') }}
                </span>
              </span>
              <span v-if="project.coverImage" class="work-row__thumb" aria-hidden="true">
                <NuxtImg
                  :src="project.coverImage.url"
                  alt=""
                  width="720"
                  sizes="xs:100vw sm:720px"
                  format="webp"
                  loading="lazy"
                />
              </span>
            </component>
          </li>
        </ol>

        <div class="work-stage reveal" aria-hidden="true">
          <div class="work-stage__frame">
            <div class="work-stage__bar">
              <span class="work-stage__dots"><i /><i /><i /></span>
              <Transition name="host" mode="out-in">
                <span :key="activeProject" class="work-stage__host">{{ hostOf(projects[activeProject]?.liveUrl) || projects[activeProject]?.title }}</span>
              </Transition>
            </div>
            <div class="work-stage__screen">
              <template v-for="(project, i) in projects" :key="project.id">
                <NuxtImg
                  v-if="project.coverImage"
                  :src="project.coverImage.url"
                  alt=""
                  width="1200"
                  sizes="xs:100vw lg:720px"
                  format="webp"
                  :loading="i === 0 ? 'eager' : 'lazy'"
                  class="work-stage__shot"
                  :class="{ 'is-active': i === activeProject }"
                />
              </template>
            </div>
          </div>
          <p class="work-stage__caption">
            <span class="work-stage__count">{{ String(activeProject + 1).padStart(2, '0') }} / {{ String(projects.length).padStart(2, '0') }}</span>
            {{ projects[activeProject]?.title }}
          </p>
        </div>
      </div>
      <p v-else class="home-empty">No projects yet</p>
    </section>

  </div>
</template>

<script setup lang="ts">
import type { DrupalAbout } from '~/types/drupal'
import type { StatusBlock as StatusBlockType } from '~/types/status'

// Parallel data fetching
const [{ data: about }, { data: posts }, { data: projects }, { data: status }, { data: stories }, { data: essays }] = await Promise.all([
  useFetch<DrupalAbout>('/api/drupal/about').catch(() => ({ data: ref(null) })),
  useFetch<any>('/api/drupal/blog', { query: { page: 1, limit: 4 } }).catch(() => ({ data: ref(null) })),
  useFetch<any[]>('/api/drupal/projects', { query: { featured: 'true' } }).catch(() => ({ data: ref([]) })),
  useFetch<StatusBlockType>('/api/status').catch(() => ({ data: ref(null) })),
  useFetch<any[]>('/api/wp/stories').catch(() => ({ data: ref([]) })),
  useFetch<any>('/api/wp/projects', { query: { per_page: 10 } }).catch(() => ({ data: ref(null) })),
])

useCacheGuard(() => !!stories.value?.length && !!essays.value?.projects?.length && !!posts.value?.posts?.length && !!projects.value?.length && !!about.value)

const essaysWithImages = computed(() =>
  (essays.value?.projects ?? []).filter((e: any) => e.featuredImage?.src).slice(0, 7),
)

const CATEGORY_LABELS: Record<string, string> = {
  civic: 'Civic',
  professional: 'Professional',
  'open-source': 'Open source',
  personal: 'Personal',
}
const categoryLabel = (category?: string) => (category && CATEGORY_LABELS[category]) || 'Project'

const NuxtLink = resolveComponent('NuxtLink')
const activeProject = ref(0)
const activate = (i: number) => { activeProject.value = i }
const hostOf = (url?: string) => {
  if (!url) return ''
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const ogAvailability = status.value?.availability ?? 'available'
const ogNote = status.value?.availabilityNote ?? ''
const ogImageUrl = `https://madsnorgaard.net/og-image.png?availability=${ogAvailability}${ogNote ? `&note=${encodeURIComponent(ogNote)}` : ''}`

const DEVELOP_KEY = 'print-developed'

function startDeveloping() {
  try {
    if (sessionStorage.getItem(DEVELOP_KEY) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    sessionStorage.setItem(DEVELOP_KEY, '1')
    document.documentElement.classList.add('develop-print')
  }
  catch {
    return
  }
}

onBeforeMount(startDeveloping)

onMounted(() => {
  const root = document.documentElement
  if (!root.classList.contains('develop-print')) return
  document.querySelector('.home-hero__print')?.addEventListener('animationend', (event) => {
    if ((event as AnimationEvent).animationName === 'develop-print') root.classList.remove('develop-print')
  })
})

if (import.meta.server) useHead({
  script: [{
    key: 'develop-print',
    tagPosition: 'head',
    innerHTML: `try{if(!sessionStorage.getItem('${DEVELOP_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('${DEVELOP_KEY}','1');document.documentElement.classList.add('develop-print')}}catch(e){}`,
  }],
})

useHead({
  title: 'Mads Nørgaard: Developer + DevOps',
  // The title already carries the name; skip the site-wide "| Mads Nørgaard" suffix.
  titleTemplate: '%s',
  meta: [
    { property: 'og:url',          content: 'https://madsnorgaard.net' },
    { property: 'og:type',         content: 'website' },
    { property: 'og:image',        content: ogImageUrl },
    { property: 'og:image:type',   content: 'image/png' },
    { property: 'og:image:width',  content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name:     'twitter:card',    content: 'summary_large_image' },
    { name:     'twitter:image',   content: ogImageUrl },
  ],
})
</script>

<style scoped>
.home-hero {
  display: grid;
  grid-template-columns: minmax(calc(max(1.5rem, (100vw - 1200px) / 2 + 1.5rem) + 32rem), 5fr) minmax(0, 6fr);
  min-height: calc(100svh - 60px);
  border-bottom: 1px solid var(--color-border);
}

.home-hero__text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 4rem 4rem 4rem max(1.5rem, calc((100vw - 1200px) / 2 + 1.5rem));
}

.home-hero__name {
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 7.5vw, 7rem);
  font-weight: 400;
  line-height: 0.92;
  letter-spacing: -0.035em;
  margin: 0 0 1.5rem;
}

.home-hero__role {
  font-family: var(--font-display);
  font-size: clamp(1.375rem, 2vw, 1.75rem);
  line-height: 1.25;
  color: var(--color-text);
  margin: 0 0 1.5rem;
  max-width: 22rem;
}

.home-hero__intro {
  max-width: 30rem;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--color-muted);
  margin: 0 0 2.5rem;
}

.home-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0;
}

.home-hero__action {
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 1.25rem;
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-text);
  transition: background-color 150ms var(--ease), border-color 150ms var(--ease), transform 120ms var(--ease);
}

.home-hero__action:hover {
  border-color: var(--color-text);
}

.home-hero__action:active {
  transform: scale(0.98);
}

.home-hero__action--primary {
  background: var(--color-text);
  border-color: var(--color-text);
  color: var(--color-bg);
}

.home-hero__action--primary:hover {
  background: #000;
}

.home-hero__darkroom {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem clamp(1.5rem, 4vw, 4rem);
  background: var(--color-bg);
  color: var(--color-text);
}

.home-hero__print {
  width: 100%;
  max-width: 960px;
}

.home-hero__print :deep(.ops__frame) {
  aspect-ratio: 3 / 2;
  background: none;
}

.home-hero__print :deep(.ops__image) {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 32px rgba(0, 0, 0, 0.35);
}

.home-hero__print :deep(.ops__caption) {
  padding-top: 1.25rem;
}

/* Section heads */

.home-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 0.5rem 1.5rem;
  margin-bottom: 2.5rem;
}

.home-head__title {
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 4.5vw, 3.5rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.025em;
  margin: 0;
}

.home-head__lede {
  grid-column: 1;
  grid-row: 2;
  margin: 0;
  color: var(--color-muted);
  font-size: 0.9375rem;
}

.home-head__more {
  grid-column: 2;
  grid-row: 1;
  font-size: 0.875rem;
  color: var(--color-muted);
  white-space: nowrap;
  border-bottom: 1px solid var(--color-border);
  transition: color 150ms var(--ease), border-color 150ms var(--ease);
}

.home-head__more:hover {
  color: var(--color-text);
  border-color: var(--color-text);
}

.home-empty {
  color: var(--color-muted);
}

/* Photography */

.home-essays {
  padding-top: 6rem;
  padding-bottom: 6rem;
}

.essay-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 3rem 1.5rem;
}

.essay {
  grid-column: span 4;
  display: block;
}

.essay--0 {
  grid-column: 1 / span 8;
  grid-row: span 2;
}

.essay--1,
.essay--2 {
  grid-column: 9 / span 4;
}

.essay--3,
.essay--4,
.essay--5,
.essay--6 {
  grid-column: span 3;
}

.essay__image {
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: var(--color-raised);
  margin-bottom: 0.75rem;
}

.essay--0 .essay__image {
  aspect-ratio: auto;
  height: calc(100% - 4.5rem);
  min-height: 20rem;
}

.essay__image :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms var(--ease);
}

.essay:hover .essay__image :deep(img) {
  transform: scale(1.015);
}

.essay__meta {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  margin: 0 0 0.25rem;
}

.essay__title {
  font-family: var(--font-display);
  font-size: 1.1875rem;
  font-weight: 400;
  line-height: 1.25;
  margin: 0;
  transition: color 150ms var(--ease);
}

.essay--0 .essay__title {
  font-size: clamp(1.5rem, 2.5vw, 2rem);
}

.essay:hover .essay__title {
  color: var(--color-accent);
}

/* Now + writing */

.home-split {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 4rem;
  padding-top: 6rem;
  padding-bottom: 6rem;
  border-top: 1px solid var(--color-border);
}

.home-split__now {
  position: sticky;
  top: 6rem;
  align-self: start;
  padding: 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

.home-split__now :deep(.status-block__label) {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-text);
  margin-bottom: 1rem;
}

.home-split__now :deep(.status-block__row) {
  grid-template-columns: 8rem 1fr;
}

.writing-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.writing-item {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 0.25rem 1.5rem;
  align-items: baseline;
  padding: 1.25rem 0;
  border-top: 1px solid var(--color-border);
}

.writing-item__date {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.writing-item__title {
  font-family: var(--font-display);
  font-size: 1.3125rem;
  font-weight: 400;
  line-height: 1.25;
  margin: 0;
  overflow-wrap: anywhere;
}

.writing-item__title a {
  transition: color 150ms var(--ease);
}

.writing-item__title a:hover {
  color: var(--color-accent);
}

.writing-item--lead {
  grid-template-columns: minmax(0, 1fr);
  padding: 0 0 2rem;
  border-top: 0;
}

.writing-item--lead .writing-item__title {
  font-size: clamp(1.75rem, 3vw, 2.375rem);
  line-height: 1.12;
  letter-spacing: -0.015em;
  margin: 0.5rem 0 0.75rem;
}

.writing-item__cover {
  display: block;
  aspect-ratio: 1200 / 630;
  overflow: hidden;
  border-radius: var(--radius-sm);
  background: var(--color-raised);
  margin-bottom: 1.25rem;
}

.writing-item__cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms var(--ease);
}

.writing-item--lead:hover .writing-item__cover img {
  transform: scale(1.015);
}

.writing-item__teaser {
  margin: 0;
  max-width: 38rem;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--color-muted);
}

/* Selected work */

.home-work {
  padding-top: 6rem;
  padding-bottom: 6rem;
  border-top: 1px solid var(--color-border);
}

.work {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 4rem;
  align-items: start;
}

.work-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid var(--color-border);
}

.work-row {
  border-top: 1px solid var(--color-border);
  transition: opacity 300ms var(--ease);
}

.work-list:hover .work-row:not(.is-active),
.work-list:focus-within .work-row:not(.is-active) {
  opacity: 0.45;
}

.work-row__link {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1.5rem 0;
  color: inherit;
}

.work-row__link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

.work-row__index {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 2.4;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}

.work-row__body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.work-row__meta,
.work-row__tech {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--color-faint);
}

.work-row__title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.01em;
  transition: color 200ms var(--ease), transform 300ms var(--ease);
}

.work-row.is-active .work-row__title {
  color: var(--color-accent);
  transform: translateX(4px);
}

.work-row__tagline {
  color: var(--color-muted);
  font-size: 0.9375rem;
  line-height: 1.5;
}

.work-row__tech {
  margin-top: 0.25rem;
}

.work-row__thumb {
  display: none;
}

.work-stage {
  position: sticky;
  top: 6rem;
}

.work-stage__frame {
  border-radius: 12px;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: 0 1px 2px rgba(31, 27, 22, 0.06), 0 24px 48px -12px rgba(31, 27, 22, 0.18);
}

.work-stage__bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 36px;
  padding: 0 0.875rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-raised);
}

.work-stage__dots {
  display: flex;
  gap: 6px;
}

.work-stage__dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(31, 27, 22, 0.14);
}

.work-stage__host {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.host-enter-active,
.host-leave-active {
  transition: opacity 150ms var(--ease), transform 150ms var(--ease);
}

.host-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.host-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.work-stage__screen {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--color-raised);
  overflow: hidden;
}

.work-stage__shot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  opacity: 0;
  transform: scale(1.04) translateY(12px);
  transition: opacity 450ms var(--ease), transform 700ms var(--ease);
}

.work-stage__shot.is-active {
  opacity: 1;
  transform: none;
}

.work-stage__caption {
  display: flex;
  gap: 1rem;
  margin: 1rem 0 0;
  font-size: 0.875rem;
  color: var(--color-muted);
}

.work-stage__count {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.7;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1024px) {
  .essay--3,
  .essay--4,
  .essay--5,
  .essay--6 {
    grid-column: span 6;
  }
}

@media (max-width: 900px) {
  .home-hero {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }

  .home-hero__text {
    padding: 3rem 1.5rem;
  }

  .home-hero__darkroom {
    padding: 2rem 1.5rem 2.5rem;
  }

  .home-split {
    grid-template-columns: minmax(0, 1fr);
    gap: 3rem;
  }

  .home-split__now {
    position: static;
    order: 2;
  }

  .work {
    grid-template-columns: minmax(0, 1fr);
  }

  .work-stage {
    display: none;
  }

  .work-list:hover .work-row:not(.is-active),
  .work-list:focus-within .work-row:not(.is-active) {
    opacity: 1;
  }

  .work-row.is-active .work-row__title {
    transform: none;
  }

  .work-row__thumb {
    display: block;
    grid-column: 2;
    margin-top: 0.75rem;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border-radius: var(--radius);
    border: 1px solid var(--color-border);
    background: var(--color-raised);
  }

  .work-row__thumb img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }
}

@media (max-width: 760px) {
  .essay-grid {
    gap: 2rem 1rem;
  }

  .essay--0,
  .essay--1,
  .essay--2 {
    grid-column: 1 / -1;
    grid-row: auto;
  }

  .essay--3,
  .essay--4,
  .essay--5,
  .essay--6 {
    grid-column: span 6;
  }

  .essay--3 .essay__title,
  .essay--4 .essay__title,
  .essay--5 .essay__title,
  .essay--6 .essay__title {
    font-size: 1rem;
  }

  .essay--0 .essay__image {
    aspect-ratio: 4 / 3;
    height: auto;
    min-height: 0;
  }

  .home-essays,
  .home-split,
  .home-work {
    padding-top: 4rem;
    padding-bottom: 4rem;
  }
}
</style>
