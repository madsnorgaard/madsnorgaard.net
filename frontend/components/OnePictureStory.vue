<template>
  <figure v-if="current" class="ops">
    <NuxtLink :to="`/one-picture-stories/${current.slug}`" class="ops__frame" :aria-label="`Read the story: ${current.title}`">
      <WpImage
        v-if="current.image"
        :key="current.id"
        :image="current.image"
        sizes="(max-width: 900px) 100vw, 960px"
        class="ops__image"
        :class="isWide ? 'ops__image--wide' : 'ops__image--tall'"
        eager
      />
    </NuxtLink>

    <figcaption class="ops__caption">
      <p class="ops__title">
        <NuxtLink :to="`/one-picture-stories/${current.slug}`">{{ current.title }}</NuxtLink>
      </p>

      <div class="ops__bar">
        <span class="ops__counter" aria-live="polite">
          {{ pad(index + 1) }} / {{ pad(count) }}
        </span>
        <span v-if="count > 1" class="ops__nav">
          <button type="button" class="ops__step" aria-label="Previous photograph" @click="step(-1)">Previous</button>
          <button type="button" class="ops__step" aria-label="Next photograph" @click="step(1)">Next</button>
        </span>
      </div>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import type { FeaturedImage } from '~/types/photo'

type Story = {
  id: number
  title: string
  caption: string
  date: string
  slug: string
  url: string
  image: FeaturedImage | null
}

const props = defineProps<{
  stories: Story[] | null
}>()

const count = computed(() => props.stories?.length ?? 0)

const dayOfYear = () => {
  const now = new Date()
  return Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000)
}

const index = useState('one-picture-story-index', () => (count.value ? dayOfYear() % count.value : 0))

const current = computed(() => props.stories?.[index.value] ?? null)

const isWide = computed(() => {
  const img = current.value?.image as { width?: number, height?: number } | null | undefined
  return !!img?.width && !!img?.height && img.width / img.height >= 3 / 2
})

function step(delta: number) {
  if (!count.value) return
  index.value = (index.value + delta + count.value) % count.value
}

const pad = (n: number) => String(n).padStart(2, '0')
</script>

<style scoped>
.ops {
  margin: 0;
}

.ops__frame {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 3 / 2;
  background: var(--color-raised);
  overflow: hidden;
}

.ops__image {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.ops__image--wide {
  width: 100%;
  height: auto;
}

.ops__image--tall {
  width: auto;
  height: 100%;
}

.ops__caption {
  padding-top: 0.75rem;
}

.ops__title {
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
  margin: 0 0 0.5rem;
  max-width: 36rem;
}

.ops__title a {
  transition: color 150ms var(--ease);
}

.ops__title a:hover {
  color: var(--color-text);
}

.ops__bar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.ops__counter {
  font-variant-numeric: tabular-nums;
}

.ops__nav {
  display: flex;
  gap: 1rem;
}

.ops__step {
  font: inherit;
  color: var(--color-muted);
  background: none;
  border: 0;
  padding: 0.25rem 0;
  cursor: pointer;
  border-bottom: 1px solid var(--color-border);
  transition: color 150ms var(--ease), border-color 150ms var(--ease);
}

.ops__step:hover {
  color: var(--color-text);
  border-color: var(--color-text);
}
</style>
