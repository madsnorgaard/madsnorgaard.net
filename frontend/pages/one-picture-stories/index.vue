<template>
  <div class="ops-index theme-dark">
    <div class="container">
      <header class="ops-index__head">
        <h1 class="ops-index__title enter">One picture stories</h1>
        <p class="ops-index__lede enter" style="--i: 1">
          Single photographs, each with the story of the moment it was taken<template v-if="posts?.length">. {{ posts.length }} so far</template>
        </p>
      </header>

      <ul v-if="posts?.length" class="ops-wall">
        <li v-for="post in posts" :key="post.id" class="ops-wall__item">
          <NuxtLink :to="`/one-picture-stories/${post.slug}`" class="ops-wall__link">
            <span class="ops-wall__print reveal-develop">
              <WpImage
                :image="post.featuredImage"
                :max-width="1024"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </span>
            <span class="ops-wall__meta reveal">{{ formatDate(post.date) }}</span>
            <span class="ops-wall__title reveal">{{ post.title }}</span>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="ops-index__empty">No stories yet</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: posts } = await useFetch<any[]>('/api/wp/posts')

useCacheGuard(() => !!posts.value?.length)

function formatDate(date: string) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

const description = 'Single documentary photographs from South Africa and Denmark by Mads Nørgaard, each with the story of the moment it was taken.'
const cover = posts.value?.[0]?.featuredImage?.src

useHead({
  title: 'One picture stories',
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: 'One picture stories' },
    { property: 'og:description', content: description },
    { property: 'og:url', content: 'https://madsnorgaard.net/one-picture-stories' },
    ...(cover ? [{ property: 'og:image', content: cover }] : []),
  ],
})
</script>

<style scoped>
.ops-index {
  background: var(--color-bg);
  color: var(--color-text);
  padding: 4rem 0 6rem;
}

.ops-index__head {
  margin-bottom: 4rem;
}

.ops-index__title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 7vw, 6rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
  margin: 0 0 1.25rem;
}

.ops-index__lede {
  max-width: 36rem;
  font-size: 1.0625rem;
  line-height: 1.6;
  color: var(--color-muted);
  margin: 0;
}

.ops-wall {
  columns: 3 18rem;
  column-gap: 2rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ops-wall__item {
  break-inside: avoid;
  margin-bottom: 3rem;
}

.ops-wall__link {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.ops-wall__print {
  display: block;
  margin-bottom: 0.75rem;
  overflow: hidden;
  background: var(--color-raised);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 32px rgba(0, 0, 0, 0.35);
}

.ops-wall__print :deep(img) {
  display: block;
  width: 100%;
  height: auto;
  transition: transform 600ms var(--ease), filter 300ms var(--ease);
}

.ops-wall__link:hover .ops-wall__print :deep(img) {
  transform: scale(1.02);
  filter: brightness(1.08);
}

.ops-wall__meta {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.ops-wall__title {
  font-family: var(--font-display);
  font-size: 1.1875rem;
  line-height: 1.3;
  transition: color 150ms var(--ease);
}

.ops-wall__link:hover .ops-wall__title {
  color: var(--color-accent);
}

.ops-index__empty {
  color: var(--color-muted);
}
</style>
