import { db, type WordEntry } from '../db/database'
import { verseSurah } from '../lib/quran'
import { fetchJson, isOnline } from './http'

interface QuranComWord {
  position: number
  char_type_name?: string
  text_uthmani?: string
  text?: string
  transliteration?: { text?: string | null }
  translation?: { text?: string | null }
}

interface QuranComVerseResponse {
  verse?: { words?: QuranComWord[] }
}

interface MorphologyResponse {
  words?: Array<{
    number?: number
    segments?: Array<{ root?: string | null }>
  }>
}

export interface VerseWordsResult {
  words: WordEntry[]
  cached: boolean
}

const offlineMessage =
  'Çevrimdışısınız. Bu ayetin kelime sözlüğü henüz önbelleğe alınmamış.'

async function fetchQuranComWords(
  surah: number,
  ayah: number,
): Promise<Omit<WordEntry, 'root'>[]> {
  const url =
    `https://api.quran.com/api/v4/verses/by_key/${surah}:${ayah}` +
    '?words=true&language=tr&word_fields=text_uthmani,transliteration,location'
  const payload = await fetchJson<QuranComVerseResponse>(url)
  const rawWords = payload.verse?.words ?? []
  return rawWords
    .filter((word) => word.char_type_name !== 'end')
    .map((word) => ({
      position: word.position,
      arabic: word.text_uthmani ?? word.text ?? '',
      transliteration: word.transliteration?.text ?? '',
      translation: word.translation?.text ?? '',
    }))
    .filter((word) => word.arabic)
}

async function fetchRoots(surah: number, ayah: number) {
  const roots = new Map<number, string>()
  try {
    const url = `https://api.quranpedia.net/v1/ayah/${surah}/${ayah}/morphology`
    const payload = await fetchJson<MorphologyResponse>(url, 7000)
    for (const word of payload.words ?? []) {
      if (!Number.isFinite(word.number)) continue
      const root = word.segments?.find((segment) => segment.root)?.root
      if (root) roots.set(Number(word.number), root)
    }
    return { roots, loaded: true }
  } catch {
    return { roots, loaded: false }
  }
}

export async function loadVerseWords(verseKey: string): Promise<VerseWordsResult> {
  const cached = await db.verseWords.get(verseKey).catch(() => undefined)
  if (cached && cached.rootsLoaded) return { words: cached.words, cached: true }
  if (!isOnline()) {
    if (cached) return { words: cached.words, cached: true }
    throw new Error(offlineMessage)
  }

  const { surah, ayah } = verseSurah(verseKey)
  if (!Number.isFinite(surah) || !Number.isFinite(ayah)) {
    throw new Error('Geçersiz ayet referansı.')
  }

  const [rootsResult, wordsResult] = await Promise.all([
    fetchRoots(surah, ayah),
    fetchQuranComWords(surah, ayah).then(
      (words) => ({ ok: true as const, words }),
      () => ({ ok: false as const }),
    ),
  ])
  if (!wordsResult.ok) {
    if (cached) return { words: cached.words, cached: true }
    throw new Error('Kelime sözlüğü yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.')
  }
  const words = wordsResult.words
  if (words.length === 0) {
    if (cached) return { words: cached.words, cached: true }
    throw new Error('Bu ayet için kelime bilgisi bulunamadı.')
  }

  const merged: WordEntry[] = words.map((word) => {
    const root = rootsResult.roots.get(word.position)
    return root ? { ...word, root } : word
  })

  await db.verseWords
    .put({
      key: verseKey,
      words: merged,
      rootsLoaded: rootsResult.loaded,
      updatedAt: Date.now(),
    })
    .catch(() => undefined)

  return { words: merged, cached: false }
}
