<template>
  <article class="case" :style="{ viewTransitionName: `case-${project.id}` }">
    <component
      :is="project.liveUrl ? 'a' : 'div'"
      v-bind="project.liveUrl ? { href: project.liveUrl, target: '_blank', rel: 'noopener noreferrer', tabindex: -1, 'aria-hidden': 'true' } : {}"
      class="case__frame reveal"
    >
      <span class="case__bar">
        <span class="case__dots"><i /><i /><i /></span>
        <span class="case__host">{{ host || project.title }}</span>
      </span>
      <span class="case__screen">
        <NuxtImg
          v-if="project.coverImage"
          :src="project.coverImage.url"
          :alt="project.coverImage.alt || `${project.title}, screenshot`"
          width="1200"
          sizes="xs:100vw lg:760px"
          format="webp"
          loading="lazy"
          class="case__shot"
        />
        <span v-else class="case__initials">{{ initials }}</span>
      </span>
    </component>

    <div class="case__text reveal">
      <p class="case__meta">
        <span class="case__index">{{ String(index + 1).padStart(2, '0') }}</span>
        {{ categoryLabel }}<template v-if="project.status === 'archived'">, archived</template>
      </p>
      <h2 class="case__title">{{ project.title }}</h2>
      <p class="case__tagline">{{ project.tagline }}</p>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div v-if="project.description" class="case__description" v-html="project.description" />

      <ul v-if="project.technologies?.length" class="case__tech">
        <li v-for="tech in project.technologies" :key="tech.id ?? tech.name">{{ tech.name }}</li>
      </ul>

      <p v-if="project.liveUrl || project.githubUrl" class="case__links">
        <a v-if="project.liveUrl" :href="project.liveUrl" target="_blank" rel="noopener noreferrer" class="case__link case__link--primary">Visit {{ host }}</a>
        <a v-if="project.githubUrl" :href="project.githubUrl" target="_blank" rel="noopener noreferrer" class="case__link">Source on GitHub</a>
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { DrupalProject } from '~/types/drupal'

const props = defineProps<{
  project: DrupalProject
  index: number
}>()

const host = computed(() => {
  if (!props.project.liveUrl) return ''
  try { return new URL(props.project.liveUrl).hostname.replace(/^www\./, '') } catch { return '' }
})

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
.case {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 4rem;
  align-items: center;
  padding: 4rem 0;
  border-top: 1px solid var(--color-border);
}

.case:nth-child(even) .case__frame {
  order: 2;
}

.case__frame {
  display: block;
  border-radius: 12px;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: 0 1px 2px rgba(31, 27, 22, 0.06), 0 24px 48px -16px rgba(31, 27, 22, 0.2);
  transition: transform 400ms var(--ease), box-shadow 400ms var(--ease);
}

a.case__frame:hover {
  transform: translateY(-4px);
  box-shadow: 0 1px 2px rgba(31, 27, 22, 0.06), 0 32px 56px -16px rgba(31, 27, 22, 0.26);
}

.case__bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 36px;
  padding: 0 0.875rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-raised);
}

.case__dots {
  display: flex;
  gap: 6px;
}

.case__dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(31, 27, 22, 0.14);
}

.case__host {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.case__screen {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--color-raised);
}

.case__shot {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 0;
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .case__shot {
      animation: case-browse linear both;
      animation-timeline: view();
      animation-range: entry 60% exit 40%;
    }
  }
}

@keyframes case-browse {
  to {
    object-position: 50% 100%;
  }
}

.case__initials {
  font-family: var(--font-display);
  font-size: 4rem;
  color: var(--color-faint);
}

.case__meta {
  display: flex;
  gap: 1rem;
  margin: 0 0 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.case__index {
  font-variant-numeric: tabular-nums;
}

.case__title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 3rem);
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin: 0 0 0.75rem;
}

.case__tagline {
  font-family: var(--font-display);
  font-size: 1.25rem;
  line-height: 1.35;
  color: var(--color-text);
  margin: 0 0 1rem;
}

.case__description {
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-muted);
  margin-bottom: 1.5rem;
}

.case__description :deep(p) {
  margin: 0 0 0.75rem;
}

.case__description :deep(p:last-child) {
  margin-bottom: 0;
}

.case__tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  list-style: none;
  margin: 0 0 1.75rem;
  padding: 0;
}

.case__tech li {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-muted);
  background: var(--color-surface);
}

.case__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0;
}

.case__link {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 1rem;
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text);
  transition: border-color 150ms var(--ease), background-color 150ms var(--ease);
}

.case__link:hover {
  border-color: var(--color-text);
}

.case__link--primary {
  background: var(--color-text);
  border-color: var(--color-text);
  color: var(--color-bg);
}

.case__link--primary:hover {
  background: #000;
}

@media (max-width: 900px) {
  .case {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    padding: 3rem 0;
  }

  .case:nth-child(even) .case__frame {
    order: 0;
  }
}
</style>
