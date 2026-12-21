import { onCLS, onINP, onLCP, type Metric } from 'web-vitals'

// Plausible props are strings and cannot be averaged, so each "Web Vitals"
// event carries a rating and a bucket instead of the raw value. The metrics
// belong to the page that was loaded, not one reached by client navigation.

const BUCKETS: Record<Metric['name'], number[]> = {
  CLS: [0.05, 0.1, 0.25],
  FCP: [1000, 1800, 3000],
  INP: [100, 200, 500],
  LCP: [1500, 2500, 4000],
  TTFB: [400, 800, 1800],
}

function bucket(metric: Metric) {
  const limits = BUCKETS[metric.name]
  const unit = metric.name === 'CLS' ? '' : ' ms'
  const upper = limits.find(limit => metric.value <= limit)
  return upper === undefined ? `> ${limits[limits.length - 1]}${unit}` : `<= ${upper}${unit}`
}

export default defineNuxtPlugin(() => {
  const landingPage = location.pathname
  const send = (metric: Metric) => {
    const plausible = (window as { plausible?: (event: string, options: object) => void }).plausible
    plausible?.('Web Vitals', {
      props: {
        metric: metric.name,
        rating: metric.rating,
        bucket: bucket(metric),
        page: landingPage,
      },
    })
  }
  onLCP(send)
  onCLS(send)
  onINP(send)
})
