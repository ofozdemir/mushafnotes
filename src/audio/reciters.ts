import type { QuranMeta } from '../lib/quran'

export interface Reciter {
  id: string
  name: string
  style: string
  folder: string
}

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'Mişari Reşid el-Afâsî',
    style: 'Murattal · 128 kbps',
    folder: 'Alafasy_128kbps',
  },
  {
    id: 'sudais',
    name: 'Abdurrahman es-Südeys',
    style: 'Murattal · 192 kbps',
    folder: 'Abdurrahmaan_As-Sudais_192kbps',
  },
  {
    id: 'husary',
    name: 'Mahmud Halil el-Husarî',
    style: 'Murattal · 128 kbps',
    folder: 'Husary_128kbps',
  },
  {
    id: 'minshawi',
    name: 'Muhammed Sıddîk el-Minşâvî',
    style: 'Murattal · 128 kbps',
    folder: 'Minshawy_Murattal_128kbps',
  },
  {
    id: 'abdulbasit',
    name: 'Abdülbasit Abdüssamed',
    style: 'Murattal · 192 kbps',
    folder: 'Abdul_Basit_Murattal_192kbps',
  },
  {
    id: 'yasser',
    name: 'Yâsir ed-Düsrî',
    style: 'Murattal · 128 kbps',
    folder: 'Yasser_Ad-Dussary_128kbps',
  },
]

export const DEFAULT_RECITER_ID = 'alafasy'

export function isReciterId(value: unknown): value is string {
  return typeof value === 'string' && RECITERS.some((reciter) => reciter.id === value)
}

export function getReciter(id: string): Reciter {
  return RECITERS.find((reciter) => reciter.id === id) ?? RECITERS[0]
}

const pad3 = (value: number) => String(value).padStart(3, '0')

export function verseAudioUrl(reciterId: string, verseKey: string): string {
  const [surah, ayah] = verseKey.split(':').map(Number)
  const folder = getReciter(reciterId).folder
  return `https://everyayah.com/data/${folder}/${pad3(surah)}${pad3(ayah)}.mp3`
}

export function adjacentVerseKey(
  meta: QuranMeta | null,
  verseKey: string,
  direction: 1 | -1,
): string | null {
  if (!meta) return null
  const [surahNumber, ayah] = verseKey.split(':').map(Number)
  if (!Number.isFinite(surahNumber) || !Number.isFinite(ayah)) return null
  const surah = meta.surahs.find((item) => item.number === surahNumber)
  if (!surah) return null

  if (direction === 1) {
    if (ayah < surah.versesCount) return `${surahNumber}:${ayah + 1}`
    const next = meta.surahs.find((item) => item.number === surahNumber + 1)
    return next ? `${next.number}:1` : null
  }

  if (ayah > 1) return `${surahNumber}:${ayah - 1}`
  const previous = meta.surahs.find((item) => item.number === surahNumber - 1)
  return previous ? `${previous.number}:${previous.versesCount}` : null
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}
