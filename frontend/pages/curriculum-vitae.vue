<template>
  <div>
    <div class="container" style="padding-top: 4rem;">
      <h1 class="cv-title enter">Curriculum Vitae</h1>
      <p v-if="careerYears" class="cv-summary enter" style="--i: 1">
        {{ careerYears }} years of building and running websites, {{ work?.length }} roles, from agencies to a 15-year civic archive
      </p>
      <p class="text-mono enter" style="--i: 2; color: var(--color-muted); margin-bottom: 4rem;">
        Mads Nørgaard · Skanderborg, Denmark · <a href="mailto:mads@madsnorgaard.net">mads@madsnorgaard.net</a>
      </p>

      <!-- ─── Work history ──────────────────────────────────────────── -->
      <section style="margin-bottom: 4rem;">
        <h2 class="text-display" style="font-size: 1.5rem; margin-bottom: 0; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;">
          Experience
        </h2>

        <div v-if="work?.length" class="cv-timeline">
          <article
            v-for="entry in work"
            :key="entry.id"
            class="work-entry reveal"
            :class="{ 'work-entry--current': entry.isCurrent }"
          >
            <div class="work-entry__meta">
              <div class="work-entry__dates">
                {{ formatYear(entry.startDate) }}–{{ entry.isCurrent ? 'present' : (formatYear(entry.endDate) || '?') }}
              </div>
              <div class="work-entry__type-badge">{{ entry.type }}</div>
            </div>

            <div>
              <h3 class="work-entry__role">{{ entry.roleTitle }}</h3>
              <p class="work-entry__employer">
                <a v-if="entry.employerUrl" :href="entry.employerUrl" target="_blank" rel="noopener noreferrer">
                  {{ entry.employer }}
                </a>
                <span v-else>{{ entry.employer }}</span>
              </p>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div class="work-entry__description" v-html="entry.description" />

              <div v-if="entry.technologies?.length" class="work-entry__tech-tags">
                <span
                  v-for="tech in entry.technologies"
                  :key="tech.id"
                  class="work-entry__tech-tag"
                >{{ tech.name }}</span>
              </div>
            </div>
          </article>
        </div>
        <p v-else class="text-mono" style="color: var(--color-muted); padding: 2rem 0;">
          Work history not available.
        </p>
      </section>

      <!-- ─── What I work with ──────────────────────────────────────── -->
      <section class="cv-screen-only" style="margin-bottom: 4rem;">
        <h2 class="text-display" style="font-size: 1.5rem; margin-bottom: 0; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;">
          What I work with
        </h2>
        <NuxtLink
          to="/what-i-work-with"
          class="text-mono"
          style="display: block; padding: 1.5rem 0; color: var(--color-muted);"
        >
          See the full stack
        </NuxtLink>
      </section>

      <ClientOnly>
        <section v-if="canShell" class="cv-shell cv-screen-only" aria-labelledby="cv-shell-title">
          <h2 id="cv-shell-title" class="text-display cv-shell__title">The same CV, as a shell</h2>
          <p class="cv-shell__lede">Click in and type <kbd>help</kbd>. A few commands are not listed. <kbd>Esc</kbd> lets go of the keyboard.</p>
          <ShellTerminal />
        </section>
      </ClientOnly>

      <!-- ─── Print note ─────────────────────────────────────────────── -->
      <p class="text-mono cv-screen-only" style="color: var(--color-muted); font-size: 0.75rem;">
        This page prints cleanly. <button style="background:none;border:none;color:var(--color-accent);font-family:var(--font-mono);font-size:0.75rem;cursor:pointer;padding:0;" @click="window.print()">Print PDF →</button>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DrupalWorkEntry } from '~/types/drupal'

const { data: work } = await useFetch<DrupalWorkEntry[]>('/api/drupal/work').catch(() => ({ data: ref([]) }))

const careerYears = computed(() => {
  const starts = (work.value ?? []).map(w => new Date(w.startDate).getFullYear()).filter(Number.isFinite)
  return starts.length ? new Date().getFullYear() - Math.min(...starts) : 0
})

function formatYear(dateString?: string) {
  if (!dateString) return ''
  return new Date(dateString).getFullYear()
}

const window = import.meta.client ? globalThis.window : null

const canShell = ref(false)
onMounted(() => {
  const query = globalThis.window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
  canShell.value = query.matches
  query.addEventListener('change', e => { canShell.value = e.matches })
})

usePageCard('curriculum-vitae')

useHead({
  title: 'Curriculum Vitae',
  meta: [
    { name: 'description', content: 'Curriculum vitae of Mads Nørgaard, senior Drupal developer and DevOps engineer in Skanderborg, Denmark: roles, employers and the technologies behind them.' },
  ],
})
</script>

<style scoped>
.cv-title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 7vw, 6rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
  margin: 0 0 1.25rem;
}

.cv-shell {
  margin: 0 0 4rem;
}

.cv-shell__title {
  font-size: 1.5rem;
  margin: 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.cv-shell__lede {
  margin: 1rem 0 1.5rem;
  color: var(--color-muted);
  font-size: 0.9375rem;
}

.cv-shell__lede kbd {
  font-family: var(--font-mono);
  font-size: 0.8em;
  padding: 0.1em 0.4em;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-surface);
}

.cv-summary {
  max-width: 36rem;
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 2.2vw, 1.625rem);
  line-height: 1.35;
  margin: 0 0 1.25rem;
}

.cv-timeline {
  position: relative;
  view-timeline: --cv;
}

.cv-timeline::before,
.cv-timeline::after {
  content: '';
  position: absolute;
  top: 3rem;
  bottom: 3rem;
  left: 168px;
  width: 1px;
  background: var(--color-border);
}

.cv-timeline::after {
  background: var(--color-accent);
  transform-origin: 50% 0;
  transform: scaleY(0);
  display: none;
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .cv-timeline::after {
      display: block;
      animation: cv-line linear both;
      animation-timeline: --cv;
      animation-range: entry 40% exit 60%;
    }
  }
}

@keyframes cv-line {
  to {
    transform: scaleY(1);
  }
}

.cv-timeline .work-entry {
  position: relative;
  grid-template-columns: 168px 1fr;
  gap: 2.5rem;
}

.cv-timeline .work-entry::before {
  content: '';
  position: absolute;
  top: 3rem;
  left: 164px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--color-bg);
  border: 1px solid var(--color-faint);
  z-index: 1;
}

.cv-timeline .work-entry--current::before {
  background: var(--color-accent);
  border-color: var(--color-accent);
}

.cv-timeline :deep(.work-entry__meta) {
  position: sticky;
  top: 6rem;
  align-self: start;
}

.cv-timeline :deep(.work-entry__dates) {
  font-family: var(--font-display);
  font-size: 1.375rem;
  color: var(--color-text);
}

@media (max-width: 768px) {
  .cv-timeline::before,
  .cv-timeline::after,
  .cv-timeline .work-entry::before {
    display: none;
  }

  .cv-timeline .work-entry {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .cv-timeline :deep(.work-entry__meta) {
    position: static;
  }
}

@media print {
  .cv-screen-only {
    display: none;
  }

  .cv-timeline::before,
  .cv-timeline::after,
  .cv-timeline .work-entry::before {
    display: none;
  }
}
</style>
