export interface SurahMeta {
  number: number
  name: string
  arabicName: string
  revelationPlace: string
  versesCount: number
  pageStart: number
  pageEnd: number
}

export interface JuzMeta {
  number: number
  firstPage: number
  lastPage: number
  firstVerse: string
  lastVerse: string
  verseCount: number
}

export interface HizbMeta {
  number: number
  juz: number
  firstPage: number
  firstVerse: string
}

export interface QuranMeta {
  generatedAt: string
  pageCount: number
  verseCount: number
  sources: Record<string, string>
  surahs: SurahMeta[]
  juzs: JuzMeta[]
  hizbs: HizbMeta[]
}

export interface Verse {
  k: string
  s: number
  a: number
  ar: string
  tr: string
  j: number
  h: number
  q: number
  p?: number
}

export interface MushafToken {
  k: string
  t?: string
  e?: boolean
}

export interface QuranPageData {
  p: number
  v: Verse[]
  l?: MushafToken[][]
}

export interface SurahData {
  number: number
  name: string
  arabicName: string
  revelationPlace: string
  revelationOrder: number
  versesCount: number
  pageStart: number
  pageEnd: number
  bismillahPre: boolean
  verses: Verse[]
}

export const PAGE_COUNT = 604
export const SURAH_COUNT = 114

const cache = new Map<string, Promise<unknown>>()

function cachedJson<T>(key: string, url: string): Promise<T> {
  const existing = cache.get(key) as Promise<T> | undefined
  if (existing) return existing

  const promise = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`Kur'an verisi yüklenemedi (${response.status})`)
      return response.json() as Promise<T>
    })
    .catch((error: unknown) => {
      cache.delete(key)
      throw error
    })

  cache.set(key, promise)
  return promise
}

const pad = (value: number) => String(value).padStart(3, '0')

export function loadMeta() {
  return cachedJson<QuranMeta>('meta', '/quran/meta.json')
}

export function loadPage(page: number) {
  const safePage = Math.min(PAGE_COUNT, Math.max(1, Math.round(page)))
  return cachedJson<QuranPageData>(`page-${safePage}`, `/quran/pages/${pad(safePage)}.json`)
}

export function loadSurah(surah: number) {
  const safeSurah = Math.min(SURAH_COUNT, Math.max(1, Math.round(surah)))
  return cachedJson<SurahData>(`surah-${safeSurah}`, `/quran/surahs/${pad(safeSurah)}.json`)
}

export function verseSurah(verseKey: string) {
  const [surah, ayah] = verseKey.split(':').map(Number)
  return { surah, ayah }
}

export async function pageForVerse(verseKey: string) {
  const { surah, ayah } = verseSurah(verseKey)
  if (!Number.isFinite(surah) || !Number.isFinite(ayah)) return undefined
  try {
    const data = await loadSurah(surah)
    return data.verses.find((verse) => verse.a === ayah)?.p
  } catch {
    return undefined
  }
}

export function findSurahForVerse(meta: QuranMeta, verseKey: string) {
  const { surah, ayah } = verseSurah(verseKey)
  const info = meta.surahs.find((item) => item.number === surah)
  return { surah, ayah, info }
}

export function juzForPage(meta: QuranMeta, page: number) {
  return (
    meta.juzs.find((juz) => page >= juz.firstPage && page <= juz.lastPage) ?? meta.juzs[0]
  )
}

export function hizbForPage(meta: QuranMeta, page: number) {
  const pageHizbs = meta.hizbs.filter((hizb) => hizb.firstPage <= page) // first pages are ascending
  return pageHizbs[pageHizbs.length - 1]
}

export function surahAtPage(meta: QuranMeta, page: number) {
  let found: SurahMeta | undefined
  for (const surah of meta.surahs) {
    if (page < surah.pageStart) break
    if (page >= surah.pageStart && page <= surah.pageEnd) {
      if (page === surah.pageStart) return surah
      found = surah
    }
  }
  return found
}
