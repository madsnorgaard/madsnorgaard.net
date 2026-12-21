<script setup lang="ts">
const route = useRoute()
const menuOpen = ref(false)
const menuToggle = ref<HTMLButtonElement | null>(null)

function closeMenu(returnFocus = false) {
  menuOpen.value = false
  if (returnFocus) menuToggle.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) closeMenu(true)
}

watch(() => route.fullPath, () => closeMenu())

watch(menuOpen, (open) => {
  document.documentElement.classList.toggle('menu-open', open)
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('menu-open')
})
</script>

<template>
  <div>
    <a href="#main" class="skip-link">Skip to content</a>
    <header class="site-header">
      <NuxtLink to="/" class="site-header__logo">Mads Nørgaard</NuxtLink>

      <div class="site-header__end">
        <div id="site-menu" class="site-menu" :class="{ 'is-open': menuOpen }">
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
          <div class="site-menu__footer">
            <a href="mailto:mads@madsnorgaard.net">mads@madsnorgaard.net</a>
            <a href="https://github.com/madsnorgaard" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
        <SiteSearch />
        <button
          ref="menuToggle"
          type="button"
          class="menu-toggle"
          aria-controls="site-menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <span class="menu-toggle__icon" aria-hidden="true" />
          <span>{{ menuOpen ? 'Close' : 'Menu' }}</span>
        </button>
      </div>
    </header>

    <main id="main" tabindex="-1">
      <slot />
    </main>

    <footer class="site-footer container">
      <span>Mads Nørgaard, Skanderborg, Denmark</span>
      <span class="site-footer__links">
        <a href="mailto:mads@madsnorgaard.net">mads@madsnorgaard.net</a>
        <a href="https://github.com/madsnorgaard" target="_blank" rel="noopener noreferrer">GitHub</a>
      </span>
      <SiteColophon />
    </footer>
  </div>
</template>
