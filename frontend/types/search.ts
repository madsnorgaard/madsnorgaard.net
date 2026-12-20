export type SearchKind = 'Writing' | 'Photography' | 'One picture' | 'Project' | 'Lab' | 'Page'

export interface SearchHit {
  kind: SearchKind
  title: string
  url: string
  snippet: string
  meta?: string
}
