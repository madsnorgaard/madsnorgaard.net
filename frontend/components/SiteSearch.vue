<template>
  <button type="button" class="search-trigger" aria-haspopup="dialog" @click="open">
    <span>Search</span>
    <kbd class="search-trigger__key">{{ shortcutLabel }}</kbd>
  </button>

  <dialog
    ref="dialogEl"
    class="search"
    aria-label="Search the site"
    @close="onClose"
    @click="onBackdropClick"
  >
    <div class="search__panel">
      <div class="search__field">
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          class="search__input"
          placeholder="Search writing, photographs, projects"
          role="combobox"
          aria-autocomplete="list"
          :aria-expanded="hits.length > 0"
          aria-controls="search-results"
          :aria-activedescendant="hits.length ? `search-hit-${active}` : undefined"
          autocomplete="off"
          spellcheck="false"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="choose(active)"
        >
        <kbd class="search__esc">esc</kbd>
      </div>

      <ul v-if="hits.length" id="search-results" class="search__results" role="listbox">
        <li
          v-for="(hit, i) in hits"
          :id="`search-hit-${i}`"
          :key="hit.url + hit.title"
          role="option"
          class="search__hit"
          :class="{ 'search__hit--active': i === active }"
          :aria-selected="i === active"
          @mousemove="active = i"
          @click="choose(i)"
        >
          <span class="search__kind">{{ hit.kind }}<template v-if="hit.meta">, {{ hit.meta }}</template></span>
          <span class="search__title">{{ hit.title }}</span>
          <span v-if="hit.snippet" class="search__snippet">{{ hit.snippet }}</span>
        </li>
      </ul>
      <p v-else-if="query.trim().length >= 2 && !pending" class="search__empty">
        Nothing matches “{{ query.trim() }}”
      </p>
      <p v-else-if="query.trim().length < 2" class="search__empty">
        Try “Drupal”, “Cape Town” or “Fourier”
      </p>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import type { SearchHit } from '~/types/search'

const dialogEl = ref<HTMLDialogElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const query = ref('')
const hits = ref<SearchHit[]>([])
const active = ref(0)
const pending = ref(false)
const shortcutLabel = ref('/')

let requestId = 0
let debounce: ReturnType<typeof setTimeout> | undefined

watch(query, (value) => {
  clearTimeout(debounce)
  const q = value.trim()
  if (q.length < 2) {
    hits.value = []
    pending.value = false
    return
  }
  pending.value = true
  debounce = setTimeout(async () => {
    const id = ++requestId
    const res = await $fetch<{ hits: SearchHit[] }>('/api/search', { query: { q } }).catch(() => ({ hits: [] }))
    if (id !== requestId) return
    hits.value = res.hits
    active.value = 0
    pending.value = false
  }, 120)
})

function open() {
  if (!dialogEl.value || dialogEl.value.open) return
  dialogEl.value.showModal()
  nextTick(() => inputEl.value?.select())
}

function close() {
  dialogEl.value?.close()
}

function onClose() {
  clearTimeout(debounce)
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogEl.value) close()
}

function move(delta: number) {
  if (!hits.value.length) return
  active.value = (active.value + delta + hits.value.length) % hits.value.length
  nextTick(() => document.getElementById(`search-hit-${active.value}`)?.scrollIntoView({ block: 'nearest' }))
}

async function choose(index: number) {
  const hit = hits.value[index]
  if (!hit) return
  close()
  await navigateTo(hit.url)
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}

function onKeydown(event: KeyboardEvent) {
  const commandK = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)
  const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping(event.target)
  if (commandK || slash) {
    event.preventDefault()
    open()
  }
}

onMounted(() => {
  shortcutLabel.value = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  clearTimeout(debounce)
})
</script>

<style scoped>
.search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 32px;
  padding: 0 0.375rem 0 0.75rem;
  font: inherit;
  font-size: 0.875rem;
  color: var(--color-muted);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: color 150ms var(--ease), border-color 150ms var(--ease);
}

.search-trigger:hover {
  color: var(--color-text);
  border-color: var(--color-text);
}

.search-trigger__key,
.search__esc {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1;
  padding: 0.25rem 0.375rem;
  color: var(--color-faint);
  background: var(--color-raised);
  border: 1px solid var(--color-border);
  border-bottom-width: 2px;
  border-radius: var(--radius-sm);
}

.search {
  width: min(640px, calc(100vw - 2rem));
  max-height: min(560px, calc(100vh - 6rem));
  margin: 12vh auto auto;
  padding: 0;
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  box-shadow: 0 24px 64px rgba(31, 27, 22, 0.18), 0 2px 6px rgba(31, 27, 22, 0.08);
}

.search[open] {
  animation: search-in 160ms var(--ease);
}

.search::backdrop {
  background: rgba(31, 27, 22, 0.32);
}

@keyframes search-in {
  from { opacity: 0; transform: translateY(-6px); }
}

.search__panel {
  display: flex;
  flex-direction: column;
  max-height: inherit;
}

.search__field {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--color-border);
}

.search__input {
  flex: 1;
  height: 56px;
  font: inherit;
  font-size: 1.0625rem;
  color: var(--color-text);
  background: none;
  border: 0;
  outline: none;
}

.search__input::-webkit-search-cancel-button {
  display: none;
}

.search__results {
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  overflow-y: auto;
}

.search__hit {
  display: grid;
  gap: 0.125rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--radius);
  cursor: pointer;
}

.search__hit--active {
  background: var(--color-raised);
}

.search__kind {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
}

.search__title {
  font-family: var(--font-display);
  font-size: 1.125rem;
  line-height: 1.3;
}

.search__hit--active .search__title {
  color: var(--color-accent);
}

.search__snippet {
  font-size: 0.8125rem;
  color: var(--color-muted);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.search__empty {
  margin: 0;
  padding: 1.25rem 1rem 1.5rem;
  font-size: 0.875rem;
  color: var(--color-muted);
}

@media (prefers-reduced-motion: reduce) {
  .search[open] {
    animation: none;
  }
}
</style>
