<template>
  <div
    class="post-card-flip"
    :class="{ 'is-flipped': flipped }"
    @click="flipped = !flipped"
  >
    <!-- Front face -->
    <div ref="front" class="post-card-flip__face post-card-flip__front" :inert="flipped">
      <div class="post-card-flip__image">
        <WpImage
          v-if="post.featuredImage?.src"
          :image="post.featuredImage"
          :max-width="768"
          sizes="(max-width: 640px) 100vw, 33vw"
        />
      </div>
      <div class="post-card-flip__body">
        <time class="post-card-flip__date">{{ formatDate(post.date) }}</time>
        <h3 class="post-card-flip__title">{{ post.title }}</h3>
        <button
          type="button"
          class="post-card-flip__hint"
          :aria-expanded="flipped"
          @click.stop="flip(true)"
        >Show the story<span class="visually-hidden">: {{ post.title }}</span></button>
      </div>
    </div>

    <!-- Back face -->
    <div ref="back" class="post-card-flip__face post-card-flip__back" :inert="!flipped">
      <div class="post-card-flip__back-body">
        <h3 class="post-card-flip__title">{{ post.title }}</h3>
        <p class="post-card-flip__excerpt">{{ post.excerpt }}</p>
        <div v-if="post.categories?.length || post.tags?.length" class="post-card-flip__terms">
          <span
            v-for="cat in post.categories"
            :key="'c' + cat.id"
            class="post-card-flip__term"
          >{{ cat.name }}</span>
          <span
            v-for="tag in post.tags"
            :key="'t' + tag.id"
            class="post-card-flip__term post-card-flip__term--tag"
          >{{ tag.name }}</span>
        </div>
        <div class="post-card-flip__actions">
          <NuxtLink
            :to="`/one-picture-stories/${post.slug}`"
            class="post-card-flip__link"
            @click.stop
          >Read →</NuxtLink>
          <button type="button" class="post-card-flip__back-btn" @click.stop="flip(false)">Back to the picture</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FeaturedImage } from '~/types/photo'

defineProps<{
  post: {
    id: number
    title: string
    slug: string
    date: string
    excerpt: string
    featuredImage: FeaturedImage | null
    categories: { id: number; name: string; slug: string }[]
    tags: { id: number; name: string; slug: string }[]
  }
}>()

const flipped = ref(false)
const front = ref<HTMLElement | null>(null)
const back = ref<HTMLElement | null>(null)

async function flip(open: boolean) {
  flipped.value = open
  await nextTick()
  const target = open ? back.value?.querySelector('.post-card-flip__link') : front.value?.querySelector('.post-card-flip__hint')
  ;(target as HTMLElement | null | undefined)?.focus()
}

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
  })
}
</script>

<style scoped>
.post-card-flip {
  perspective: 1000px;
  cursor: pointer;
  height: 400px;
  position: relative;
}

.post-card-flip__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: transform 500ms cubic-bezier(0.23, 1, 0.32, 1);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  overflow: hidden;
}

.post-card-flip__front {
  transform: rotateY(0deg);
}

.post-card-flip__back {
  transform: rotateY(180deg);
  display: flex;
  flex-direction: column;
}

.post-card-flip.is-flipped .post-card-flip__front {
  transform: rotateY(-180deg);
}

.post-card-flip.is-flipped .post-card-flip__back {
  transform: rotateY(0deg);
}

/* Front */
.post-card-flip__image {
  height: 220px;
  overflow: hidden;
  background: var(--color-border);
}

.post-card-flip__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-card-flip__body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.post-card-flip__date {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.post-card-flip__title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 500;
  margin: 0;
  line-height: 1.25;
  color: var(--color-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-card-flip__hint {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
  margin-top: auto;
  align-self: flex-start;
  min-height: 24px;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
}
.post-card-flip__hint::after {
  content: '';
  position: absolute;
  inset: 0;
}

/* Back */
.post-card-flip__back-body {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 100%;
  overflow-y: auto;
}

.post-card-flip__excerpt {
  font-size: 0.85rem;
  color: var(--color-muted);
  line-height: 1.6;
  margin: 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 6;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-card-flip__terms {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.post-card-flip__term {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.15em 0.5em;
  background: var(--color-accent-dim);
  color: var(--color-accent);
}

.post-card-flip__term--tag {
  background: transparent;
  border: 1px dashed var(--color-border);
  color: var(--color-muted);
}

.post-card-flip__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.post-card-flip__link,
.post-card-flip__back-btn {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  text-decoration: none;
}

.post-card-flip__link {
  color: var(--color-accent);
}

.post-card-flip__back-btn {
  padding: 0;
  background: none;
  border: 0;
  color: var(--color-muted);
  cursor: pointer;
}

.post-card-flip__link:hover {
  text-decoration: underline;
}
</style>
