<template>
  <section class="status-block" aria-labelledby="status-block-label">
    <h2 id="status-block-label" class="status-block__label">Now</h2>

    <dl class="status-block__grid">
      <div v-if="focus" class="status-block__row">
        <dt>Focus</dt>
        <dd>{{ focus }}</dd>
      </div>

      <div class="status-block__row">
        <dt>Location</dt>
        <dd>{{ status?.location ?? 'Skanderborg, Denmark' }}</dd>
      </div>

      <div class="status-block__row">
        <dt>Employer</dt>
        <dd>{{ status?.employer ?? 'Eksponent' }}</dd>
      </div>

      <div class="status-block__row">
        <dt>Availability</dt>
        <dd>
          <span
            class="status-block__dot"
            :class="`status-block__dot--${status?.availability ?? 'available'}`"
            aria-hidden="true"
          />
          {{ availabilityLabel }}
          <span v-if="status?.availabilityNote" class="status-block__note">({{ status.availabilityNote }})</span>
        </dd>
      </div>

      <div v-if="status?.lastCommit" class="status-block__row">
        <dt>Last commit</dt>
        <dd>{{ status.lastCommit.timeAgo }}, {{ status.lastCommit.repo }}</dd>
      </div>

      <div v-if="status?.activeLanguages?.length" class="status-block__row">
        <dt>Writing code in</dt>
        <dd>{{ status.activeLanguages.join(', ') }}</dd>
      </div>

      <div v-if="status?.lastPhoto" class="status-block__row">
        <dt>Latest photograph</dt>
        <dd>
          <a :href="status.lastPhoto.url" class="status-block__photo-link">{{ status.lastPhoto.title }}</a>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import type { StatusBlock as StatusBlockType } from '~/types/status'

const props = defineProps<{
  status: StatusBlockType | null
  focus?: string
}>()

const availabilityLabel = computed(() => {
  switch (props.status?.availability) {
    case 'busy':          return 'Busy'
    case 'not-available': return 'Not available'
    default:              return 'Available for work'
  }
})
</script>

<style scoped>
.status-block {
  font-size: 0.875rem;
  line-height: 1.5;
}

.status-block__label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--color-faint);
  margin: 0 0 0.75rem;
}

.status-block__grid {
  margin: 0;
  border-top: 1px solid var(--color-border);
}

.status-block__row {
  display: grid;
  grid-template-columns: 9rem 1fr;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.status-block__row dt {
  color: var(--color-faint);
}

.status-block__row dd {
  margin: 0;
  color: var(--color-text);
}

.status-block__dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 0.375rem;
  vertical-align: 0.05em;
}

.status-block__dot--available     { background: #3B8A5A; }
.status-block__dot--busy          { background: #B7832A; }
.status-block__dot--not-available { background: var(--color-accent); }

.status-block__note {
  color: var(--color-muted);
}

.status-block__photo-link {
  border-bottom: 1px solid var(--color-border);
  transition: border-color 150ms var(--ease);
}

.status-block__photo-link:hover {
  border-color: var(--color-text);
}
</style>
