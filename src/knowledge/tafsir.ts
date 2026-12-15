import { db, type TafsirPassage } from '../db/database'
import { verseSurah } from '../lib/quran'
import { fetchJson, isOnline } from './http'

export const TAFSIR_SOURCE_ID = 'tr.mukhtasar'
export const TAFSIR_SOURCE_NAME = 'Muhtasar Tefsir (Türkçe)'

interface IqraTafsirResponse {
  data?: {
    tafsirId?: string
    passages?: Array<{ fromAyah: number; toAyah: number; html: string }>
  }
}

export interface VerseTafsirResult {
  text: string
  sourceName: string
  range?: string
  cached: boolean
}

const offlineMessage =
  'Çevrimdışısınız. Bu surenin tefsiri henüz önbelleğe alınmamış.'

function htmlToText(html: string): string {
  if (!html.includes('<')) return html.replace(/\s+/g, ' ').trim()
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.body.querySelectorAll('script, style').forEach((element) => element.remove())
  doc.body.querySelectorAll('br').forEach((element) => element.replaceWith('\n'))
  doc.body
    .querySelectorAll('p, div, li, h1, h2, h3, h4, h5, h6')
    .forEach((element) => element.append('\n'))
  return (doc.body.textContent ?? '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

function passageCacheKey(surah: number) {
  return `${TAFSIR_SOURCE_ID}:${surah}`
}

function findPassage(passages: TafsirPassage[], ayah: number) {
  return passages.find((passage) => ayah >= passage.fromAyah && ayah <= passage.toAyah)
}

function toResult(passage: TafsirPassage, cached: boolean): VerseTafsirResult {
  return {
    text: passage.text,
    sourceName: TAFSIR_SOURCE_NAME,
    range:
      passage.fromAyah !== passage.toAyah
        ? `${passage.fromAyah}–${passage.toAyah}. ayetler`
        : undefined,
    cached,
  }
}

export async function loadVerseTafsir(verseKey: string): Promise<VerseTafsirResult> {
  const { surah, ayah } = verseSurah(verseKey)
  if (!Number.isFinite(surah) || !Number.isFinite(ayah)) {
    throw new Error('Geçersiz ayet referansı.')
  }

  const key = passageCacheKey(surah)
  const cached = await db.tafsirs.get(key).catch(() => undefined)
  const cachedPassage = cached ? findPassage(cached.passages, ayah) : undefined
  if (cachedPassage) return toResult(cachedPassage, true)
  if (!isOnline()) throw new Error(offlineMessage)

  let payload: IqraTafsirResponse
  try {
    payload = await fetchJson<IqraTafsirResponse>(
      `https://iqra.website/api/public/v1/tafsirs/${TAFSIR_SOURCE_ID}/surahs/${surah}`,
      10000,
    )
  } catch {
    throw new Error('Tefsir yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.')
  }

  const passages: TafsirPassage[] = (payload.data?.passages ?? [])
    .map((passage) => ({
      fromAyah: passage.fromAyah,
      toAyah: passage.toAyah,
      text: htmlToText(passage.html ?? ''),
    }))
    .filter((passage) => passage.text)

  if (passages.length === 0) {
    throw new Error('Bu sure için tefsir içeriği bulunamadı.')
  }

  await db.tafsirs
    .put({
      key,
      surah,
      tafsirId: payload.data?.tafsirId ?? TAFSIR_SOURCE_ID,
      passages,
      updatedAt: Date.now(),
    })
    .catch(() => undefined)

  const passage = findPassage(passages, ayah)
  if (!passage) throw new Error('Bu ayet için tefsir kaydı bulunamadı.')
  return toResult(passage, false)
}
