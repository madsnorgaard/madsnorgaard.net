<template>
  <article class="project-card reveal">
    <div class="project-card__image">
      <NuxtPicture
        v-if="project.coverImage"
        :src="project.coverImage.url"
        :alt="project.coverImage.alt || project.title"
        format="avif,webp"
        sizes="xs:100vw sm:50vw lg:400px"
        loading="lazy"
      />
      <span v-else class="project-card__initials" aria-hidden="true">{{ initials }}</span>
    </div>

    <p class="project-card__meta">
      {{ categoryLabel }}<template v-if="project.status === 'archived'">, archived</template>
    </p>
    <h3 class="project-card__title">{{ project.title }}</h3>
    <p class="project-card__tagline">{{ project.tagline }}</p>

    <p v-if="project.technologies?.length" class="project-card__tech">
      {{ project.technologies.map(t => t.name).join(', ') }}
    </p>

    <details v-if="project.description" class="project-card__details">
      <summary>About the project</summary>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="project-card__description" v-html="project.description" />
    </details>

    <p v-if="project.liveUrl || project.githubUrl" class="project-card__links">
      <a v-if="project.liveUrl" :href="project.liveUrl" target="_blank" rel="noopener noreferrer">Live site</a>
      <a v-if="project.githubUrl" :href="project.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
    </p>
  </article>
</template>

<script setup lang="ts">
import type { DrupalProject } from '~/types/drupal'

const props = defineProps<{
  project: DrupalProject
}>()

const initials = computed(() =>
  props.project.shortCode ||
  props.project.title
    .split(/[\s\-_\.]+/)
    .filter(Boolean)
    .slice(0, 3)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('')
)

const categoryLabel = computed(() => {
  const map: Record<string, string> = {
    civic: 'Civic',
    professional: 'Professional',
    'open-source': 'Open source',
    personal: 'Personal',
  }
  return map[props.project.category] ?? props.project.category
})
</script>

<style scoped>
.project-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.project-card__image {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-raised);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.project-card__image picture {
  display: block;
  width: 100%;
  height: 100%;
}

.project-card__image :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.project-card__initials {
  font-family: var(--font-display);
  font-size: 2.5rem;
  color: var(--color-faint);
}

.project-card__meta {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  margin: 0 0 0.375rem;
}

.project-card__title {
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 400;
  line-height: 1.2;
  margin: 0 0 0.375rem;
}

.project-card__tagline {
  font-size: 0.9375rem;
  color: var(--color-muted);
  line-height: 1.5;
  margin: 0 0 0.75rem;
}

.project-card__tech {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--color-faint);
  margin: 0 0 0.75rem;
}

.project-card__details {
  font-size: 0.875rem;
  margin: 0 0 0.75rem;
}

.project-card__details summary {
  cursor: pointer;
  color: var(--color-muted);
  width: fit-content;
  transition: color 150ms var(--ease);
}

.project-card__details summary:hover {
  color: var(--color-text);
}

.project-card__description {
  color: var(--color-muted);
  line-height: 1.6;
  padding-top: 0.5rem;
}

.project-card__description :deep(p) {
  margin: 0 0 0.5rem;
}

.project-card__links {
  display: flex;
  gap: 1.25rem;
  font-size: 0.875rem;
  margin: 0;
}

.project-card__links a {
  border-bottom: 1px solid var(--color-border);
  transition: border-color 150ms var(--ease), color 150ms var(--ease);
}

.project-card__links a:hover {
  color: var(--color-accent);
  border-color: currentColor;
}
</style>
