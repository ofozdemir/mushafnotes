const TURKISH_CIRCUMFLEX_MAP: Record<string, string> = {
  â: 'a',
  î: 'i',
  û: 'u',
  Â: 'A',
  Î: 'İ',
  Û: 'U',
}

export function normalizeSurahName(name: string): string {
  return name.replace(/[âîûÂÎÛ]/g, (char) => TURKISH_CIRCUMFLEX_MAP[char] ?? char)
}

export function normalizeTurkishSearch(text: string): string {
  return normalizeSurahName(text)
    .toLocaleLowerCase('tr-TR')
    .replace(/['’-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
