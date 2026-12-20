<template>
  <div class="container" style="padding-top: 4rem; padding-bottom: 4rem;">
    <h1 class="stack-title enter">What I work with</h1>
    <p class="stack-lede enter" style="--i: 1">The tools behind the projects, from what I reach for every day to what I keep around for the odd job</p>

    <div
      v-for="group in stack"
      :key="group.label"
      class="stack-group"
    >
      <h2 class="stack-group__label reveal">{{ group.label }}</h2>

      <dl style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div
          v-for="item in group.items"
          :key="item.name"
          class="stack-item reveal"
        >
          <dt style="font-family: var(--font-mono); font-size: 0.9rem; color: var(--color-text);">
            {{ item.name }}
          </dt>
          <dd style="margin: 0; font-size: 0.9rem; color: var(--color-muted); line-height: 1.5;">
            {{ item.note }}
          </dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<script setup lang="ts">
const stack = [
  {
    label: 'What I work with daily',
    items: [
      { name: 'Drupal 11',     note: 'primary craft, building on it for 15+ years' },
      { name: 'Vue / Nuxt 3',  note: 'this site runs on it' },
      { name: 'Docker',        note: 'everything I touch lives in a container' },
      { name: 'GitHub Actions', note: 'automated the boring parts' },
      { name: 'PHP 8',         note: 'still here, still fast' },
    ],
  },
  {
    label: 'What I work with regularly',
    items: [
      { name: 'Traefik',    note: 'reverse proxy for everything on VPS' },
      { name: 'MariaDB',    note: 'Drupal primary database' },
      { name: 'Redis',      note: 'Drupal cache backend' },
      { name: 'Solr',       note: 'search infrastructure (including SAHO)' },
      { name: 'Linux',      note: 'Ubuntu server administration' },
      { name: 'Bash',       note: 'scripting and automation' },
      { name: 'TypeScript', note: 'Nuxt / frontend work' },
    ],
  },
  {
    label: 'What I\'ve worked with',
    items: [
      { name: 'Symfony',  note: '2019–2021' },
      { name: 'React',    note: 'occasional, prefer Vue' },
      { name: 'WordPress', note: 'migrating away, still maintaining 6 sites' },
      { name: 'Python',   note: 'AI-assisted metadata work at SAHO' },
    ],
  },
  {
    label: 'Currently learning',
    items: [
      { name: 'Rust',     note: 'for fun, not production (yet)' },
      { name: 'GraphQL',  note: 'next layer on the Drupal stack' },
    ],
  },
  {
    label: 'Retired',
    items: [
      { name: 'WordPress (primary)', note: 'not gone, just less interesting now' },
      { name: 'Drupal 7',            note: 'EOL in 2025 (finally)' },
      { name: 'jQuery',              note: 'you know what you did' },
    ],
  },
]

usePageCard('what-i-work-with')

useHead({
  title: 'What I work with',
  meta: [
    { name: 'description', content: 'The tools Mads Nørgaard works with: Drupal, Nuxt, Docker and the self-hosted infrastructure behind his projects, from daily drivers to the ones he retired.' },
  ],
})
</script>

<style scoped>
.stack-title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 7vw, 6rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
  margin: 0 0 1.25rem;
}

.stack-lede {
  max-width: 36rem;
  font-size: 1.0625rem;
  line-height: 1.6;
  color: var(--color-muted);
  margin: 0 0 4rem;
}

.stack-group {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 2rem;
  padding: 2.5rem 0;
  border-top: 1px solid var(--color-border);
}

.stack-group__label {
  position: sticky;
  top: 6rem;
  align-self: start;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 400;
  line-height: 1.15;
  margin: 0;
}

.stack-item {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 1.5rem;
  align-items: baseline;
}

@media (max-width: 768px) {
  .stack-group {
    grid-template-columns: minmax(0, 1fr);
  }

  .stack-group__label {
    position: static;
  }

  .stack-item {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.125rem;
  }
}
</style>
