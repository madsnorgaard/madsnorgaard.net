<template>
  <div class="container" style="padding-top: 4rem; padding-bottom: 4rem;">
    <header class="projects-head">
      <h1 class="projects-head__title enter">Projects</h1>
      <p class="projects-head__lede enter" style="--i: 1">
        Platforms I have built or run, from municipal services and media groups to a 15-year history archive<template v-if="allProjects?.length">. {{ allProjects.length }} projects, {{ techCount }} technologies</template>
      </p>
    </header>

    <section v-if="allProjects?.length" style="margin-bottom: 6rem;">
      <ProjectsSphereFilter v-model="sphere" :options="sphereOptions" class="enter" style="--i: 2" />
      <div v-if="filteredProjects.length" class="cases">
        <ProjectsProjectCard
          v-for="(project, i) in filteredProjects"
          :key="project.id"
          :project="project"
          :index="i"
        />
      </div>
      <p v-else class="text-mono" style="color: var(--color-muted)">
        No projects in this sphere yet.
      </p>
    </section>

    <!-- ─── Open source / GitHub ─────────────────────────────────────── -->
    <section v-if="repos?.length">
      <h2 class="repos-title reveal">Open source on GitHub</h2>
      <div style="display: flex; flex-direction: column; gap: 0;">
        <a
          v-for="repo in repos"
          :key="repo.id"
          :href="repo.htmlUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="repo-row reveal"
        >
          <div>
            <span class="repo-row__name">{{ repo.name }}</span>
            <span v-if="repo.description" class="repo-row__desc">: {{ repo.description }}</span>
          </div>
          <div class="repo-row__meta">
            <span v-if="repo.language" class="repo-row__lang">{{ repo.language }}</span>
            <span v-if="repo.stars > 0" class="repo-row__stars">★ {{ repo.stars }}</span>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { DrupalProject } from '~/types/drupal'
import type { GitHubRepo } from '~/types/github'
import type { SphereValue } from '~/types/sphere'

const [{ data: allProjects }, { data: repos }] = await Promise.all([
  useFetch<DrupalProject[]>('/api/drupal/projects'),
  useFetch<GitHubRepo[]>('/api/github/repos'),
])

useCacheGuard(() => !!allProjects.value?.length && !!repos.value?.length)

const selectedSphere = ref<SphereValue>('all')

const sphere = computed<SphereValue>({
  get: () => selectedSphere.value,
  set: (value) => {
    const apply = () => { selectedSphere.value = value }
    if (import.meta.client && 'startViewTransition' in document && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(async () => {
        apply()
        await nextTick()
      })
    } else {
      apply()
    }
  },
})

const techCount = computed(() => new Set((allProjects.value ?? []).flatMap(p => p.technologies?.map(t => t.name) ?? [])).size)

const filteredProjects = computed(() => {
  const list = allProjects.value ?? []
  if (selectedSphere.value === 'all') return list
  return list.filter((p) => p.category === selectedSphere.value)
})

const sphereOptions = computed(() => {
  const list = allProjects.value ?? []
  const countBy = (cat: string) => list.filter((p) => p.category === cat).length
  return [
    { value: 'all' as const,           label: 'All',         count: list.length },
    { value: 'civic' as const,         label: 'Civic',       count: countBy('civic') },
    { value: 'professional' as const,  label: 'Professional', count: countBy('professional') },
    { value: 'open-source' as const,   label: 'Open source', count: countBy('open-source') },
    { value: 'personal' as const,      label: 'Personal',    count: countBy('personal') },
  ].filter(option => option.value === 'all' || option.count > 0)
})

usePageCard('projects')

useHead({
  title: 'Projects',
  meta: [
    { name: 'description', content: 'Drupal and Nuxt platforms built or run by Mads Nørgaard: Nordisk Film, OS2udoglær, ÅbenForms, South African History Online and more, with the open source behind them.' },
  ],
})
</script>

<style scoped>
.projects-head {
  margin-bottom: 3rem;
}

.projects-head__title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 7vw, 6rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
  margin: 0 0 1.25rem;
}

.projects-head__lede {
  max-width: 40rem;
  font-size: 1.0625rem;
  line-height: 1.6;
  color: var(--color-muted);
  margin: 0;
}

.cases {
  margin-top: 2.5rem;
  border-bottom: 1px solid var(--color-border);
}

.repos-title {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 400;
  letter-spacing: -0.02em;
  margin: 0 0 1.5rem;
}
.repo-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 1rem 0;
  border-bottom: 1px solid var(--color-border);
  text-decoration: none;
  font-size: 0.9rem;
  transition: background 150ms;
  gap: 1rem;
}

.repo-row:hover {
  color: var(--color-accent);
}

/* The name+description column must be allowed to shrink (min-width:0) so a long
   description wraps instead of forcing the flex row past the viewport on narrow
   phones. */
.repo-row > div:first-child {
  min-width: 0;
}

.repo-row__name {
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--color-text);
}

.repo-row__desc {
  color: var(--color-muted);
}

.repo-row__meta {
  display: flex;
  gap: 0.75rem;
  flex-shrink: 0;
}

.repo-row__lang,
.repo-row__stars {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}
</style>
