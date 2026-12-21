// Posts tagged "changelog" in Drupal are commit-log summaries. They stay
// published and linked but are noindexed, left out of the sitemap, feed and
// search, and folded into a "Site changelog" list at the foot of /writing, so
// the writing section ranks and reads on the real articles.
export const CHANGELOG_TAG = 'changelog'

export function isChangelogTag(name: string | undefined | null): boolean {
  return (name ?? '').trim().toLowerCase() === CHANGELOG_TAG
}

export function isChangelogPost(post: { tags?: { name: string }[] } | null | undefined): boolean {
  return post?.tags?.some(t => isChangelogTag(t.name)) ?? false
}
