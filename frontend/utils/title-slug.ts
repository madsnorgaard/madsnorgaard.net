const TRANSLITERATIONS: Record<string, string> = {
  ø: 'o',
  æ: 'ae',
  å: 'aa',
  ß: 'ss',
  œ: 'oe',
  đ: 'd',
  ł: 'l',
  þ: 'th',
}

export function titleSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[øæåßœđłþ]/g, c => TRANSLITERATIONS[c] ?? c)
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’‘`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
