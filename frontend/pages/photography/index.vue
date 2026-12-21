<template>
  <div class="container" style="padding-top: 4rem;">
    <h1 class="photo-index__title enter">Photography</h1>
    <p class="photo-index__lede enter" style="--i: 1">
      Documentary work from South Africa, Denmark and beyond<template v-if="data?.total">, {{ data.total }} essays</template>
    </p>

    <!-- Category filter -->
    <div v-if="categories.length" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 2rem;">
      <NuxtLink
        to="/photography"
        class="filter-pill"
        :class="{ 'filter-pill--active': !currentCat }"
      >All</NuxtLink>
      <NuxtLink
        v-for="cat in categories"
        :key="cat.slug"
        :to="`/photography?cat=${cat.slug}`"
        class="filter-pill"
        :class="{ 'filter-pill--active': currentCat === cat.slug }"
      >{{ cat.name }}</NuxtLink>
    </div>

    <!-- Project collections grid -->
    <div v-if="data?.projects?.length" class="collection-grid">
      <NuxtLink
        v-for="project in data.projects"
        :key="project.id"
        :to="`/photography/${project.slug}`"
        class="collection-grid__item"
      >
        <div class="collection-grid__image-wrap reveal-develop">
          <WpImage
            v-if="project.featuredImage?.src"
            :image="project.featuredImage"
            :max-width="1024"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            class="collection-grid__image"
          />
        </div>
        <p class="collection-grid__cat">{{ project.categories?.[0]?.name ?? 'Photo essay' }}<template v-if="project.featuredImage?.exif?.year">, {{ project.featuredImage.exif.year }}</template></p>
        <h2 class="collection-grid__title">{{ project.title }}</h2>
      </NuxtLink>
    </div>
    <div v-else-if="error" class="photo-index__notice" role="status">
      <p>The photo archive did not answer just now.</p>
      <button type="button" class="photo-index__retry" :disabled="status === 'pending'" @click="refresh()">
        {{ status === 'pending' ? 'Loading' : 'Try again' }}
      </button>
    </div>
    <p v-else class="photo-index__notice">
      {{ currentCat ? 'No essays in this category yet' : 'No photo essays yet' }}
    </p>

    <!-- Pagination -->
    <div v-if="data && data.totalPages > 1" class="pagination">
      <NuxtLink
        v-if="currentPage > 1"
        :to="pageLink(currentPage - 1)"
        class="pagination__link"
      >Previous</NuxtLink>
      <span class="pagination__info text-mono">
        Page {{ currentPage }} of {{ data.totalPages }}
      </span>
      <NuxtLink
        v-if="currentPage < data.totalPages"
        :to="pageLink(currentPage + 1)"
        class="pagination__link"
      >Next</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

const currentPage = computed(() => Number(route.query.page) || 1)
const currentCat = computed(() => route.query.cat as string | undefined)

const { data, error, refresh, status } = await useFetch<any>('/api/wp/projects', {
  query: computed(() => ({
    page: currentPage.value,
    per_page: 24,
    ...(currentCat.value ? { project_cat: currentCat.value } : {}),
  })),
})

// Full category list so every pill stays visible while a filter is active
const { data: catData } = await useFetch<any>('/api/wp/project-categories')

useCacheGuard(() => !!data.value?.projects?.length && !!catData.value?.categories?.length)
const categories = computed(() => catData.value?.categories ?? [])

function pageLink(page: number) {
  const q: Record<string, string> = { page: String(page) }
  if (currentCat.value) q.cat = currentCat.value
  return { path: '/photography', query: q }
}

const firstImage = computed(() => data.value?.projects?.[0]?.featuredImage?.src || '')

useHead({
  title: 'Photography',
  meta: [
    { name: 'description',         content: 'Documentary photography archive by Mads Nørgaard. Cape Town, Johannesburg, Denmark and beyond.' },
    { property: 'og:title',        content: 'Photography | Mads Nørgaard' },
    { property: 'og:description',  content: 'Documentary photography collections from South Africa, Denmark and beyond' },
    { property: 'og:image',        content: firstImage },
    { property: 'og:url',          content: 'https://madsnorgaard.net/photography' },
    { property: 'og:type',         content: 'website' },
    { name: 'twitter:card',        content: 'summary_large_image' },
    { name: 'twitter:title',       content: 'Photography | Mads Nørgaard' },
    { name: 'twitter:description', content: 'Documentary photography collections' },
    { name: 'twitter:image',       content: firstImage },
  ],
})
</script>

<style scoped>
.photo-index__title {
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 6vw, 4.5rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 1rem;
}

.photo-index__lede {
  color: var(--color-muted);
  margin: 0 0 2.5rem;
}

.collection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
  gap: 3rem 1.5rem;
  margin-top: 1rem;
}

.collection-grid__item {
  display: block;
}

.collection-grid__image-wrap {
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: var(--color-raised);
  margin-bottom: 0.75rem;
}

.collection-grid__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms var(--ease);
}

.collection-grid__item:hover .collection-grid__image {
  transform: scale(1.015);
}

.photo-index__notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding: 3rem 0;
  color: var(--color-muted);
}

.photo-index__notice p {
  margin: 0;
}

.photo-index__retry {
  height: 36px;
  padding: 0 0.875rem;
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  font: inherit;
  font-size: 0.875rem;
  color: var(--color-text);
  cursor: pointer;
  transition: border-color 150ms var(--ease);
}

.photo-index__retry:hover:not(:disabled) {
  border-color: var(--color-text);
}

.collection-grid__cat {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  margin: 0 0 0.25rem;
}

.collection-grid__title {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 400;
  line-height: 1.25;
  margin: 0;
  transition: color 150ms var(--ease);
}

.collection-grid__item:hover .collection-grid__title {
  color: var(--color-accent);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 3rem 0;
}

.pagination__link {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--color-accent);
  text-decoration: none;
  transition: opacity 150ms;
}

.pagination__link:hover {
  opacity: 0.7;
}

.pagination__info {
  font-size: 0.8rem;
  color: var(--color-muted);
}
</style>
