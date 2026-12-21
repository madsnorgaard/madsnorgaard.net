<template>
  <p class="site-colophon">{{ text }}</p>
</template>

<script setup lang="ts">
const deployedAt = useRuntimeConfig().public.deployedAt as string
const text = ref('')

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]

function ago(iso: string) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  if (!Number.isFinite(seconds) || seconds < 0) return ''
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return format.format(-Math.floor(seconds / size), unit)
  }
  return 'just now'
}

onMounted(() => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const served = nav && nav.responseEnd > nav.requestStart ? Math.round(nav.responseEnd - nav.requestStart) : 0
  const deployed = deployedAt ? ago(deployedAt) : ''
  text.value = [
    served ? `Served from Germany in ${served} ms` : 'Served from Germany',
    deployed && `deployed ${deployed}`,
  ].filter(Boolean).join(', ')
})
</script>

<style scoped>
.site-colophon {
  flex-basis: 100%;
  min-height: 1.5em;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}
</style>
