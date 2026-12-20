<template>
  <div>
    <section class="hero container">
      <div class="hero__text">
        <h1 class="hero__name">Mads Nørgaard</h1>
        <p class="hero__intro">{{ about?.intro ?? 'Self-taught senior developer and DevOps engineer. 15 years building on Drupal, PHP, Docker, and Linux. Currently at Eksponent. Also volunteering for South African History Online since 2018. Documentary photographer.' }}</p>
        <p class="hero__actions">
          <NuxtLink to="/cv" class="hero__action hero__action--primary">Read the CV</NuxtLink>
          <NuxtLink to="/photography" class="hero__action">See the photographs</NuxtLink>
        </p>
        <StatusBlock :status="status" class="hero__status" />
      </div>

      <div v-if="stories?.length" class="hero__photo">
        <OnePictureStory :stories="stories" />
      </div>
    </section>

    <section class="section container">
      <div class="section__header">
        <h2 class="section__title">Recent writing</h2>
        <NuxtLink to="/writing" class="section__all-link">All writing</NuxtLink>
      </div>

      <div v-if="posts?.posts?.length">
        <article
          v-for="post in posts.posts.slice(0, 3)"
          :key="post.id"
          class="post-card"
        >
          <time class="post-card__date" :datetime="post.date">
            {{ formatDate(post.date) }}
          </time>
          <div>
            <h3 class="post-card__title">
              <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
            </h3>
            <p class="post-card__teaser">{{ post.teaser }}</p>
          </div>
        </article>
      </div>
      <p v-else class="text-mono" style="color: var(--color-muted)">No posts yet</p>
    </section>

    <section class="section container">
      <div class="section__header">
        <h2 class="section__title">Selected work</h2>
        <NuxtLink to="/projects" class="section__all-link">All projects</NuxtLink>
      </div>

      <div v-if="projects?.length" class="projects-grid">
        <ProjectsProjectCard
          v-for="project in projects"
          :key="project.id"
          :project="project"
        />
      </div>
      <p v-else class="text-mono" style="color: var(--color-muted)">No projects yet</p>
    </section>

    <section class="section container">
      <div class="section__header">
        <div>
          <h2 class="section__title">Shell</h2>
          <p class="section__lede">The CV and projects as a shell, with a few hidden commands</p>
        </div>
      </div>
      <Terminal />
    </section>
  </div>
</template>

<script setup lang="ts">
import type { DrupalAbout } from '~/types/drupal'
import type { StatusBlock as StatusBlockType } from '~/types/status'

// Parallel data fetching
const [{ data: about }, { data: posts }, { data: projects }, { data: status }, { data: stories }] = await Promise.all([
  useFetch<DrupalAbout>('/api/drupal/about').catch(() => ({ data: ref(null) })),
  useFetch<any>('/api/drupal/blog', { query: { page: 1, limit: 3 } }).catch(() => ({ data: ref(null) })),
  useFetch<any[]>('/api/drupal/projects', { query: { featured: 'true' } }).catch(() => ({ data: ref([]) })),
  useFetch<StatusBlockType>('/api/status').catch(() => ({ data: ref(null) })),
  useFetch<any[]>('/api/wp/stories').catch(() => ({ data: ref([]) })),
])

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const ogAvailability = status.value?.availability ?? 'available'
const ogNote = status.value?.availabilityNote ?? ''
const ogImageUrl = `https://madsnorgaard.net/og-image.png?availability=${ogAvailability}${ogNote ? `&note=${encodeURIComponent(ogNote)}` : ''}`

useHead({
  title: 'Mads Nørgaard: Developer + DevOps',
  // The title already carries the name; skip the site-wide "| Mads Nørgaard" suffix.
  titleTemplate: '%s',
  meta: [
    { property: 'og:url',          content: 'https://madsnorgaard.net' },
    { property: 'og:type',         content: 'website' },
    { property: 'og:image',        content: ogImageUrl },
    { property: 'og:image:type',   content: 'image/png' },
    { property: 'og:image:width',  content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name:     'twitter:card',    content: 'summary_large_image' },
    { name:     'twitter:image',   content: ogImageUrl },
  ],
})
</script>
