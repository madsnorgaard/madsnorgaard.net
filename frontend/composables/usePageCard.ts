export function usePageCard(name: string) {
  const siteUrl = (useRuntimeConfig().public?.siteUrl as string) || 'https://madsnorgaard.net'
  const image = `${siteUrl}/og/page/${name}.jpg`
  useSeoMeta({
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterCard: 'summary_large_image',
    twitterImage: image,
  })
}
