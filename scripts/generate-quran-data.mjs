import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'public/quran')
const pagesDir = path.join(outDir, 'pages')
const surahsDir = path.join(outDir, 'surahs')

const ARABIC_SOURCE = 'https://api.alquran.cloud/v1/quran/quran-uthmani'
const TURKISH_SOURCE = 'https://api.alquran.cloud/v1/quran/tr.diyanet'
const CHAPTERS_SOURCE = 'https://api.quran.com/api/v4/chapters?language=tr'

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'MushafNotes-build-script/1.0' },
  })
  if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`)
  return response.json()
}

function clean(text) {
  return text.replace(/^\uFEFF/, '').replace(/\s+/g, ' ').trim()
}

const pad = (value) => String(value).padStart(3, '0')
const verseKey = (surah, ayah) => `${surah}:${ayah}`

console.log('Kur\'an verisi indiriliyor…')
const [arabic, turkish, chaptersPayload] = await Promise.all([
  fetchJson(ARABIC_SOURCE),
  fetchJson(TURKISH_SOURCE),
  fetchJson(CHAPTERS_SOURCE),
])

const arabicSurahs = arabic?.data?.surahs
const turkishSurahs = turkish?.data?.surahs
const chapters = chaptersPayload?.chapters

if (!Array.isArray(arabicSurahs) || !Array.isArray(turkishSurahs) || !Array.isArray(chapters)) {
  throw new Error('Beklenmeyen veri biçimi')
}

const chaptersByNumber = new Map(chapters.map((chapter) => [chapter.id, chapter]))
const turkishByNumber = new Map(turkishSurahs.map((surah) => [surah.number, surah]))

const basmala = clean(arabicSurahs[0]?.ayahs?.[0]?.text ?? '')
const pages = new Map()
const surahData = new Map()
const juzStats = new Map()
const hizbStats = new Map()
const surahMeta = []

let totalVerses = 0

for (const arabicSurah of arabicSurahs) {
  const number = arabicSurah.number
  const chapter = chaptersByNumber.get(number)
  const turkishSurah = turkishByNumber.get(number)
  if (!chapter || !turkishSurah) throw new Error(`Sure eşleşmedi: ${number}`)

  const turkishAyahs = new Map(turkishSurah.ayahs.map((ayah) => [ayah.numberInSurah, ayah]))
  const outVerses = []
  let firstPage = Infinity
  let lastPage = 0

  for (const ayah of arabicSurah.ayahs) {
    const translation = turkishAyahs.get(ayah.numberInSurah)
    if (!translation) throw new Error(`Meal eksik: ${number}:${ayah.numberInSurah}`)

    const page = ayah.page
    const hizb = Math.floor((ayah.hizbQuarter - 1) / 4) + 1
    let arabicText = clean(ayah.text)
    // AlQuran Cloud, 1 ve 9 dışındaki surelerin ilk ayetine besmeleyi önek olarak ekliyor.
    if (number !== 1 && number !== 9 && ayah.numberInSurah === 1 && basmala && arabicText.startsWith(basmala)) {
      arabicText = arabicText.slice(basmala.length).trim()
    }
    const verse = {
      k: verseKey(number, ayah.numberInSurah),
      s: number,
      a: ayah.numberInSurah,
      ar: arabicText,
      tr: clean(translation.text),
      j: ayah.juz,
      h: hizb,
      q: ayah.hizbQuarter,
    }

    outVerses.push({ ...verse, p: page })
    totalVerses += 1
    firstPage = Math.min(firstPage, page)
    lastPage = Math.max(lastPage, page)

    if (!pages.has(page)) pages.set(page, [])
    pages.get(page).push(verse)

    if (!juzStats.has(ayah.juz)) {
      juzStats.set(ayah.juz, {
        number: ayah.juz,
        firstPage: page,
        lastPage: page,
        firstVerse: verse.k,
        verseCount: 0,
      })
    }
    const juzStat = juzStats.get(ayah.juz)
    juzStat.firstPage = Math.min(juzStat.firstPage, page)
    juzStat.lastPage = Math.max(juzStat.lastPage, page)
    juzStat.lastVerse = verse.k
    juzStat.verseCount += 1

    if (!hizbStats.has(hizb)) {
      hizbStats.set(hizb, {
        number: hizb,
        juz: ayah.juz,
        firstPage: page,
        firstVerse: verse.k,
      })
    }
  }

  surahData.set(number, {
    number,
    name: chapter.translated_name?.name ?? chapter.name_simple,
    arabicName: chapter.name_arabic ?? arabicSurah.name.replace(/^سُورَةُ\s*/u, ''),
    revelationPlace: chapter.revelation_place === 'madinah' ? 'Medine' : 'Mekke',
    revelationOrder: chapter.revelation_order,
    versesCount: outVerses.length,
    pageStart: firstPage,
    pageEnd: lastPage,
    bismillahPre: chapter.bismillah_pre,
    verses: outVerses,
  })

  surahMeta.push({
    number,
    name: chapter.translated_name?.name ?? chapter.name_simple,
    arabicName: chapter.name_arabic ?? arabicSurah.name.replace(/^سُورَةُ\s*/u, ''),
    revelationPlace: chapter.revelation_place === 'madinah' ? 'Medine' : 'Mekke',
    versesCount: outVerses.length,
    pageStart: firstPage,
    pageEnd: lastPage,
  })
}

if (pages.size !== 604 || totalVerses !== 6236) {
  throw new Error(`Beklenmeyen sayım: ${pages.size} sayfa, ${totalVerses} ayet`)
}

const juzs = [...juzStats.values()].sort((a, b) => a.number - b.number)
const hizbs = [...hizbStats.values()].sort((a, b) => a.number - b.number)
if (juzs.length !== 30 || hizbs.length !== 60) {
  throw new Error(`Beklenmeyen cüz/hizb sayısı: ${juzs.length}/${hizbs.length}`)
}
const meta = {
  generatedAt: new Date().toISOString(),
  pageCount: 604,
  verseCount: totalVerses,
  sources: {
    arabic: 'AlQuran Cloud — quran-uthmani (Tanzil Uthmani)',
    turkish: 'AlQuran Cloud — tr.diyanet (Diyanet İşleri)',
    chapters: 'Quran.com API v4 — Türkçe sure adları',
  },
  surahs: surahMeta,
  juzs,
  hizbs,
}

await rm(outDir, { recursive: true, force: true })
await mkdir(pagesDir, { recursive: true })
await mkdir(surahsDir, { recursive: true })

await writeFile(path.join(outDir, 'meta.json'), JSON.stringify(meta), 'utf8')

for (let page = 1; page <= 604; page += 1) {
  const verses = pages.get(page)
  if (!verses) throw new Error(`Sayfa boş: ${page}`)
  await writeFile(
    path.join(pagesDir, `${pad(page)}.json`),
    JSON.stringify({ p: page, v: verses }),
    'utf8',
  )
}

for (const [number, data] of surahData) {
  await writeFile(path.join(surahsDir, `${pad(number)}.json`), JSON.stringify(data), 'utf8')
}

const files = await readdir(pagesDir)
console.log(`✓ public/quran/meta.json — ${meta.surahs.length} sure, ${meta.juzs.length} cüz`)
console.log(`✓ public/quran/pages/ — ${files.length} sayfa, ${totalVerses} ayet`)
console.log(`✓ public/quran/surahs/ — ${surahData.size} sure`)
