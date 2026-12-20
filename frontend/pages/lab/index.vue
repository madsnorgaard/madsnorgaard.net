<template>
  <div class="container lab">
    <p class="text-label lab__kicker">Lab · P100</p>
    <h1 class="text-display text-display--section lab__title">
      Maps, maths and other nerdy things
    </h1>
    <p class="lab__intro">
      Small experiments with South Africa and Denmark as the data. Mostly geometry, some history,
      all of it running in the browser.
    </p>

    <ul class="lab-list">
      <li v-for="e in experiments" :key="e.to" class="reveal">
        <NuxtLink :to="e.to" class="lab-list__item">
          <span class="lab-list__page">P1{{ e.n }}</span>
          <span class="lab-list__title">{{ e.title }}</span>
          <span class="lab-list__desc">{{ e.desc }}</span>
          <span class="lab-list__screen" aria-hidden="true">
            <NuxtImg
              :src="`${siteUrl}/og/lab/${e.card}.png`"
              alt=""
              width="480"
              height="252"
              format="webp"
              loading="lazy"
            />
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { LAB_EXPERIMENTS as experiments } from '~/utils/lab-experiments'

const siteUrl = (useRuntimeConfig().public?.siteUrl as string) || 'https://madsnorgaard.net'
const ogImage = `${siteUrl}/og/lab/fourier-south-africa.png`

useSeoMeta({
  title: 'Lab · Mads Nørgaard',
  description: 'Interactive maths and map experiments using South Africa and Denmark: Fourier epicycles, the coastline paradox and more.',
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
  twitterImage: ogImage,
})

</script>

<style scoped>
.lab-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--color-border);
}
.lab-list__item {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr) 15rem;
  grid-template-rows: auto 1fr;
  gap: 0.25rem 1rem;
  padding: 1.75rem 0;
  border-bottom: 1px solid var(--color-border);
}
.lab-list__page {
  grid-row: span 2;
  align-self: start;
  justify-self: start;
  margin-top: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-faint);
  font-variant-numeric: tabular-nums;
}
.lab-list__title {
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(1.375rem, 3vw, 1.75rem);
  line-height: 1.2;
  transition: color 0.15s;
}
.lab-list__item:hover .lab-list__title,
.lab-list__item:focus-visible .lab-list__title {
  color: var(--color-accent);
}
.lab-list__desc {
  align-self: start;
  color: var(--color-muted);
  max-width: 600px;
}
.lab-list__screen {
  grid-column: 3;
  grid-row: 1 / span 2;
  align-self: center;
  aspect-ratio: 1200 / 630;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--color-border);
  background: #060606;
}
.lab-list__screen img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.85;
  transition: opacity 200ms var(--ease), transform 500ms var(--ease);
}
.lab-list__item:hover .lab-list__screen img,
.lab-list__item:focus-visible .lab-list__screen img {
  opacity: 1;
  transform: scale(1.04);
}
@media (max-width: 640px) {
  .lab-list__item {
    grid-template-columns: 3.5rem minmax(0, 1fr);
  }
  .lab-list__screen {
    grid-column: 2;
    grid-row: auto;
    margin-top: 0.75rem;
  }
}
</style>
