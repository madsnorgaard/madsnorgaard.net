<template>
  <div class="error-page">
    <a href="#main" class="skip-link">Skip to content</a>
    <header class="site-header">
      <NuxtLink to="/" class="site-header__logo">Mads Nørgaard</NuxtLink>

      <div class="site-header__end">
        <nav aria-label="Main">
          <ul class="site-nav">
            <li><NuxtLink to="/curriculum-vitae">CV</NuxtLink></li>
            <li><NuxtLink to="/writing">Writing</NuxtLink></li>
            <li><NuxtLink to="/projects">Projects</NuxtLink></li>
            <li><NuxtLink to="/photography">Photographs</NuxtLink></li>
            <li><NuxtLink to="/lab">Lab</NuxtLink></li>
            <li><NuxtLink to="/what-i-work-with">Stack</NuxtLink></li>
          </ul>
        </nav>
        <SiteSearch />
      </div>
    </header>

    <main id="main" tabindex="-1" class="error-page__main container">
      <p class="error-page__code text-label">{{ code }}</p>
      <h1 class="error-page__title">{{ copy.title }}</h1>
      <p class="error-page__lede">
        <template v-if="is404">
          Nothing lives at <code class="error-page__path">{{ path }}</code>. It may have moved, or the link has a typo.
        </template>
        <template v-else>{{ copy.lede }}</template>
      </p>

      <section v-if="is404 && guesses.length" class="error-page__block" aria-labelledby="guesses-title">
        <h2 id="guesses-title" class="text-label">Perhaps you were looking for</h2>
        <ul class="error-page__hits">
          <li v-for="hit in guesses" :key="hit.url">
            <NuxtLink :to="hit.url" class="error-page__hit" @click="leave(hit.url, $event)">
              <span class="error-page__kind">{{ hit.kind }}<template v-if="hit.meta">, {{ hit.meta }}</template></span>
              <span class="error-page__hit-title">{{ hit.title }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section class="error-page__block" aria-labelledby="search-title">
        <h2 id="search-title" class="text-label">Search the site</h2>
        <form role="search" class="error-page__search" @submit.prevent="search">
          <label for="error-search" class="visually-hidden">Search writing, projects, photographs and the lab</label>
          <input
            id="error-search"
            v-model="query"
            type="search"
            name="q"
            autocomplete="off"
            placeholder="Drupal, Cape Town, Fourier"
          >
          <button type="submit">Search</button>
        </form>
        <p class="visually-hidden" aria-live="polite">{{ status }}</p>
        <ul v-if="results.length" class="error-page__hits">
          <li v-for="hit in results" :key="hit.url + hit.title">
            <NuxtLink :to="hit.url" class="error-page__hit" @click="leave(hit.url, $event)">
              <span class="error-page__kind">{{ hit.kind }}<template v-if="hit.meta">, {{ hit.meta }}</template></span>
              <span class="error-page__hit-title">{{ hit.title }}</span>
            </NuxtLink>
          </li>
        </ul>
        <p v-else-if="searched && !pending" class="error-page__empty">Nothing matches “{{ searched }}”</p>
      </section>

      <nav class="error-page__block" aria-labelledby="sections-title">
        <h2 id="sections-title" class="text-label">Or start from a section</h2>
        <ul class="error-page__sections">
          <li v-for="s in sections" :key="s.to">
            <NuxtLink :to="s.to" @click="leave(s.to, $event)">{{ s.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </main>

    <footer class="site-footer container">
      <span>Mads Nørgaard, Skanderborg, Denmark</span>
      <span>
        <a href="mailto:mads@madsnorgaard.net">mads@madsnorgaard.net</a>
        ·
        <a href="https://github.com/madsnorgaard" target="_blank" rel="noopener noreferrer">github.com/madsnorgaard</a>
      </span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import type { SearchHit } from '~/types/search'

const props = defineProps<{ error: NuxtError }>()

const route = useRoute()
const code = computed(() => props.error?.statusCode || 500)
const is404 = computed(() => code.value === 404)
const path = computed(() => route.path)

const copy = computed(() => {
  if (is404.value) return { title: 'Page not found', lede: '' }
  if (code.value === 503) {
    return {
      title: 'Temporarily unavailable',
      lede: 'Part of the site could not reach its archive just now. Try again in a minute.',
    }
  }
  return {
    title: 'Something went wrong',
    lede: 'The server could not finish this page. Try again, or carry on from one of the links below.',
  }
})

const sections = [
  { to: '/', label: 'Home' },
  { to: '/writing', label: 'Writing' },
  { to: '/projects', label: 'Projects' },
  { to: '/photography', label: 'Photographs' },
  { to: '/one-picture-stories', label: 'One picture stories' },
  { to: '/lab', label: 'Lab' },
  { to: '/curriculum-vitae', label: 'Curriculum Vitae' },
]

const STOP = new Set(['the', 'and', 'a', 'of', 'in', 'to', 'for', 'on', 'at', 'html', 'php', 'www', 'index', 'writing', 'projects', 'photography', 'photographs', 'stories', 'lab', 'one', 'picture', 'tag', 'category'])

const pathTerms = computed(() =>
  decodeURIComponent(path.value)
    .split(/[^a-z0-9æøå]+/i)
    .map(w => w.toLowerCase())
    .filter(w => w.length > 2 && !STOP.has(w)),
)

const guesses = ref<SearchHit[]>([])
const query = ref('')
const searched = ref('')
const results = ref<SearchHit[]>([])
const pending = ref(false)
const status = ref('')

async function fetchHits(q: string) {
  const res = await $fetch<{ hits: SearchHit[] }>('/api/search', { query: { q } }).catch(() => ({ hits: [] }))
  return res.hits ?? []
}

async function search() {
  const q = query.value.trim()
  if (q.length < 2) return
  pending.value = true
  results.value = (await fetchHits(q)).slice(0, 8)
  searched.value = q
  pending.value = false
  status.value = results.value.length
    ? `${results.value.length} result${results.value.length === 1 ? '' : 's'} for ${q}`
    : `Nothing matches ${q}`
}

function leave(to: string, event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  clearError({ redirect: to })
}

onMounted(async () => {
  if (!is404.value || !pathTerms.value.length) return
  const seen = new Set<string>()
  const terms = pathTerms.value
  const queries = [...terms.map((_, i) => terms.slice(0, terms.length - i).join(' ')), ...terms.slice(1)]
  for (const q of queries) {
    for (const hit of await fetchHits(q)) {
      if (seen.has(hit.url)) continue
      seen.add(hit.url)
      guesses.value.push(hit)
    }
    if (guesses.value.length >= 4) break
  }
  guesses.value = guesses.value.slice(0, 4)
})

useHead({
  title: copy.value.title,
  meta: [
    { name: 'robots', content: 'noindex' },
  ],
})
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.error-page__main {
  flex: 1;
  width: 100%;
  max-width: 760px;
  padding-top: clamp(3rem, 10vh, 7rem);
  padding-bottom: 5rem;
}

.error-page__code {
  margin: 0 0 1rem;
  color: var(--color-accent);
}

.error-page__title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 8vw, 5.5rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
  margin: 0 0 1.25rem;
}

.error-page__lede {
  font-size: 1.125rem;
  line-height: 1.6;
  color: var(--color-muted);
  margin: 0;
  max-width: 36em;
  overflow-wrap: anywhere;
}

.error-page__path {
  font-family: var(--font-mono);
  font-size: 0.9em;
  color: var(--color-text);
  background: var(--color-surface);
  padding: 0.1em 0.35em;
}

.error-page__block {
  margin-top: 3rem;
}

.error-page__block > h2 {
  margin: 0 0 0.75rem;
}

.error-page__hits {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--color-border);
}

.error-page__hits li {
  border-bottom: 1px solid var(--color-border);
}

.error-page__hit {
  display: grid;
  gap: 0.2rem;
  padding: 0.85rem 0;
}

.error-page__kind {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.error-page__hit-title {
  font-family: var(--font-display);
  font-size: 1.25rem;
  line-height: 1.25;
  transition: color 150ms var(--ease);
}

.error-page__hit:hover .error-page__hit-title {
  color: var(--color-accent);
}

.error-page__search {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.error-page__search input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 0 0.85rem;
  font: inherit;
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}

.error-page__search input::placeholder {
  color: var(--color-faint);
}

.error-page__search button {
  min-height: 44px;
  padding: 0 1.1rem;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--color-bg);
  background: var(--color-text);
  border: 0;
  cursor: pointer;
}

.error-page__empty {
  color: var(--color-muted);
  margin: 0;
}

.error-page__sections {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
}

.error-page__sections a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline;
  text-decoration-color: var(--color-border);
  text-underline-offset: 0.25em;
  transition: text-decoration-color 150ms var(--ease);
}

.error-page__sections a:hover {
  text-decoration-color: currentColor;
}
</style>
