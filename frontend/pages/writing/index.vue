<template>
  <div class="container" style="padding-top: 4rem;">
    <h1 class="writing-index__title enter">Writing</h1>
    <p class="writing-index__lede">
      Notes on Drupal, Nuxt, self-hosted infrastructure and civic tech.
      <a href="/feed.xml" class="writing-index__rss">RSS feed</a>
    </p>

    <nav v-if="allTags.length" class="tag-filter" aria-label="Filter by tag">
      <NuxtLink
        to="/writing"
        class="filter-pill"
        :class="{ 'filter-pill--active': !currentTag }"
      >All</NuxtLink>
      <NuxtLink
        v-for="tag in commonTags"
        :key="tag.slug"
        :to="`/writing?tag=${tag.slug}`"
        class="filter-pill"
        :class="{ 'filter-pill--active': currentTag === tag.slug }"
      >{{ tag.name }} <span class="tag-filter__count">{{ tag.count }}</span></NuxtLink>
      <details v-if="rareTags.length" class="tag-filter__more">
        <summary>{{ rareTags.length }} more tags</summary>
        <div class="tag-filter__rare">
          <NuxtLink
            v-for="tag in rareTags"
            :key="tag.slug"
            :to="`/writing?tag=${tag.slug}`"
            class="filter-pill"
          >{{ tag.name }}</NuxtLink>
        </div>
      </details>
    </nav>

    <ol v-if="articles.length" class="writing-rows">
      <li
        v-for="post in articles"
        :key="post.id"
        class="writing-row reveal"
        :class="{ 'writing-row--cover': post.coverImage }"
      >
        <p class="writing-row__meta">
          <time :datetime="post.date">{{ formatDate(post.date) }}</time>
          <span v-if="post.readingMinutes">{{ post.readingMinutes }} min read</span>
        </p>
        <div class="writing-row__body">
          <h2 class="writing-row__title">
            <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
          </h2>
          <p class="writing-row__teaser">{{ post.teaser }}</p>
          <p v-if="post.tags?.length" class="writing-row__tags">
            {{ post.tags.map(tag => tag.name).join(', ') }}
          </p>
        </div>
        <NuxtLink
          v-if="post.coverImage"
          :to="`/writing/${post.slug}`"
          class="writing-row__cover"
          :style="{ viewTransitionName: `cover-${post.slug}` }"
          tabindex="-1"
          aria-hidden="true"
        >
          <NuxtImg
            :src="post.coverImage.url"
            :alt="post.coverImage.alt"
            width="320"
            height="213"
            sizes="160px sm:320px"
            format="webp"
            fit="cover"
            loading="lazy"
          />
        </NuxtLink>
      </li>
    </ol>
    <p v-else class="text-mono" style="color: var(--color-muted); padding: 3rem 0;">
      <template v-if="currentTag">No posts tagged "{{ currentTag }}".</template>
      <template v-else>No posts yet.</template>
    </p>

    <details v-if="changelog.length" class="writing-changelog">
      <summary>Site changelog, {{ changelog.length }} {{ changelog.length === 1 ? 'entry' : 'entries' }}</summary>
      <ol class="writing-changelog__list">
        <li v-for="post in changelog" :key="post.id">
          <time :datetime="post.date">{{ formatDate(post.date) }}</time>
          <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
        </li>
      </ol>
    </details>
  </div>
</template>

<script setup lang="ts">
import type { DrupalBlogPost, DrupalTag } from '~/types/drupal'

const route = useRoute()
const currentTag = computed(() => route.query.tag as string | undefined)

const { data: posts } = await useFetch<{ posts: DrupalBlogPost[]; total: number }>('/api/drupal/blog', {
  query: computed(() => ({
    page: 1,
    limit: 100,
    ...(currentTag.value ? { tag: currentTag.value } : {}),
  })),
})

const showChangelogInline = computed(() => isChangelogTag(currentTag.value))
const articles = computed(() =>
  (posts.value?.posts ?? []).filter(p => showChangelogInline.value || !isChangelogPost(p)),
)
const changelog = computed(() =>
  showChangelogInline.value ? [] : (posts.value?.posts ?? []).filter(isChangelogPost),
)

const allTags = computed<Array<DrupalTag & { count: number }>>(() => {
  const map = new Map<string, DrupalTag & { count: number }>()
  articles.value.forEach(p =>
    p.tags?.forEach((t) => {
      const seen = map.get(t.id)
      map.set(t.id, { ...t, count: (seen?.count ?? 0) + 1 })
    }),
  )
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const commonTags = computed(() =>
  allTags.value.filter(t => t.count > 1 || t.slug === currentTag.value),
)
const rareTags = computed(() =>
  allTags.value.filter(t => t.count === 1 && t.slug !== currentTag.value),
)

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Filtered /writing?tag=… views are thin duplicates of /writing: keep them
// crawlable but noindex, so only the main index competes for the query.
if (currentTag.value) {
  useRobotsRule('noindex, follow')
}

usePageCard('writing')

useHead(() => ({
  title: currentTag.value
    ? `Writing: ${currentTag.value}`
    : 'Writing',
  meta: [
    { name: 'description', content: 'Writing by Mads Nørgaard on Drupal, Nuxt, self-hosted infrastructure, open source and civic tech in Denmark and South Africa.' },
  ],
}))
</script>

<style scoped>
.writing-index__title {
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 6vw, 4.5rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 1rem;
}

.writing-index__lede {
  color: var(--color-muted);
  margin: 0 0 2.5rem;
}

.writing-changelog {
  margin: 3rem 0 0;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
}

.writing-changelog summary {
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--color-muted);
  min-height: 24px;
}

.writing-changelog__list {
  list-style: none;
  margin: 1rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

.writing-changelog__list li {
  display: grid;
  grid-template-columns: 8rem minmax(0, 1fr);
  gap: 1rem;
  font-size: 0.9375rem;
}

.writing-changelog__list time {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}

.writing-changelog__list a:hover {
  color: var(--color-accent);
}

.writing-index__rss {
  margin-left: 0.5rem;
  color: var(--color-text);
  border-bottom: 1px solid var(--color-border);
  transition: border-color 150ms var(--ease);
}

.writing-index__rss:hover {
  border-color: var(--color-text);
}

.tag-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.tag-filter__count {
  margin-left: 0.375rem;
  opacity: 0.8;
  font-variant-numeric: tabular-nums;
}

.tag-filter__more[open] {
  flex-basis: 100%;
}

.tag-filter__more summary {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
  cursor: pointer;
  list-style: none;
  border-bottom: 1px solid var(--color-border);
}

.tag-filter__more summary::-webkit-details-marker {
  display: none;
}

.tag-filter__more[open] summary {
  color: var(--color-text);
}

.tag-filter__rare {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.writing-rows {
  list-style: none;
  margin: 2rem 0 0;
  padding: 0;
  border-bottom: 1px solid var(--color-border);
}

.writing-row {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr) 10rem;
  gap: 0.5rem 2rem;
  align-items: start;
  padding: 1.75rem 0;
  border-top: 1px solid var(--color-border);
}

.writing-row__meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0.375rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}

.writing-row__body {
  grid-column: 2;
  max-width: 42rem;
}

.writing-row__title {
  font-family: var(--font-display);
  font-size: clamp(1.375rem, 2.2vw, 1.75rem);
  font-weight: 400;
  line-height: 1.2;
  margin: 0 0 0.5rem;
}

.writing-row__title a {
  transition: color 150ms var(--ease);
}

.writing-row__title a:hover {
  color: var(--color-accent);
}

.writing-row__teaser {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
}

.writing-row__tags {
  margin: 0.75rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.writing-row__cover {
  grid-column: 3;
  grid-row: 1;
  display: block;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  border-radius: var(--radius-sm);
  background: var(--color-raised);
}

.writing-row__cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms var(--ease);
}

.writing-row:hover .writing-row__cover img {
  transform: scale(1.03);
}

@media (max-width: 760px) {
  .writing-row {
    grid-template-columns: minmax(0, 1fr) 6rem;
  }

  .writing-row__meta {
    grid-column: 1 / -1;
    flex-direction: row;
    gap: 1rem;
    margin: 0;
  }

  .writing-row__body {
    grid-column: 1;
  }

  .writing-row__cover {
    grid-column: 2;
    grid-row: 2;
  }
}
</style>
