import type { QuranMeta, QuranPageData, Verse } from '../lib/quran'
import { hizbForPage, juzForPage } from '../lib/quran'
import { HizbMark, JuzMark, JuzRose, SurahBanner } from './Ornaments'
import { VerseView } from './VerseView'

interface MushafPageProps {
  meta: QuranMeta
  page: QuranPageData
  showMeal: boolean
  activeVerseKey?: string
  playingVerseKey?: string
  onBookmarkVerse?: (verse: Verse) => void
}

export function MushafPage({
  meta,
  page,
  showMeal,
  activeVerseKey,
  playingVerseKey,
  onBookmarkVerse,
}: MushafPageProps) {
  const juz = juzForPage(meta, page.p)
  const hizb = hizbForPage(meta, page.p)
  const juzStartsHere = juz.firstPage === page.p
  const hizbStartsHere = meta.hizbs.some((item) => item.firstPage === page.p)
  const surahMap = new Map(meta.surahs.map((surah) => [surah.number, surah]))

  return (
    <div className="relative mx-auto w-full max-w-[50rem] px-4 sm:px-8">
      {juzStartsHere && (
        <div className="absolute left-0 top-4 z-10 hidden sm:block xl:-left-8">
          <JuzRose number={juz.number} />
        </div>
      )}

      <div className="mushaf-page tezhip-frame relative rounded-[1.55rem] px-4 pb-6 pt-5 sm:px-7 sm:pb-8 sm:pt-7">
        <span className="mushaf-page-corner mushaf-page-corner-tl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-tr" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-bl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-br" aria-hidden="true" />

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gold-400/30 pb-3 text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-gold-600">
          <span className="rounded-full border border-gold-400/35 bg-parchment-100/70 px-2.5 py-1">
            {juz.number}. Cüz
          </span>
          <span className="hidden items-center gap-2 text-ink-500 sm:inline-flex">
            <span className="h-px w-8 bg-gold-400/50" aria-hidden="true" />
            Mushaf · {page.p}. Sayfa
            <span className="h-px w-8 bg-gold-400/50" aria-hidden="true" />
          </span>
          <span className="rounded-full border border-gold-400/35 bg-parchment-100/70 px-2.5 py-1">
            {hizb.number}. Hizb
          </span>
        </div>

        <div className="space-y-1">
          {page.v.map((verse, index) => {
            const previous = index > 0 ? page.v[index - 1] : undefined
            const surah = surahMap.get(verse.s)
            const startsSurah = verse.a === 1
            const startsJuz =
              (index === 0 && juzStartsHere && !startsSurah) ||
              (previous !== undefined && previous.j !== verse.j)
            const startsHizb =
              (index === 0 && hizbStartsHere) ||
              (previous !== undefined && previous.h !== verse.h)

            return (
              <div key={verse.k}>
                {startsSurah && surah && (
                  <SurahBanner surah={surah} showBasmala={surah.number !== 1 && surah.number !== 9} />
                )}
                {startsJuz && <JuzMark number={verse.j} />}
                {startsHizb && !startsJuz && <HizbMark number={verse.h} juz={verse.j} />}
                <VerseView
                  verse={verse}
                  showMeal={showMeal}
                  active={activeVerseKey === verse.k}
                  playing={playingVerseKey === verse.k}
                  onBookmark={onBookmarkVerse}
                />
              </div>
            )
          })}
        </div>

        <footer className="mt-5 flex items-center justify-center gap-3 border-t border-gold-400/25 pt-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-400/70" aria-hidden="true" />
          <span className="font-display text-sm font-semibold text-ink-500">{page.p}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-400/70" aria-hidden="true" />
        </footer>
      </div>
    </div>
  )
}
