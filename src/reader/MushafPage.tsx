import { BookmarkPlus } from 'lucide-react'
import type { QuranMeta, QuranPageData, Verse } from '../lib/quran'
import { hizbForPage, juzForPage } from '../lib/quran'
import { HizbMark, JuzMark, JuzRose, SurahBanner } from './Ornaments'
import { MushafLines } from './MushafLines'
import { VerseView } from './VerseView'

interface MushafPageProps {
  meta: QuranMeta
  page: QuranPageData
  showMeal: boolean
  activeVerseKey?: string
  playingVerseKey?: string
  onBookmarkVerse?: (verse: Verse) => void
  onVerseAction?: (verse: Verse) => void
}

export function MushafPage({
  meta,
  page,
  showMeal,
  activeVerseKey,
  playingVerseKey,
  onBookmarkVerse,
  onVerseAction,
}: MushafPageProps) {
  const juz = juzForPage(meta, page.p)
  const hizb = hizbForPage(meta, page.p)
  const juzStartsHere = juz.firstPage === page.p
  const hizbStartsHere = meta.hizbs.some((item) => item.firstPage === page.p)
  const surahMap = new Map(meta.surahs.map((surah) => [surah.number, surah]))
  const hasLines = Array.isArray(page.l) && page.l.length === 15
  const specialPage = page.p === 1 || page.p === 2

  return (
    <div className="mushaf-sheet relative mx-auto w-full max-w-[54rem] px-2 sm:px-4">
      <div className="mushaf-page tezhip-frame relative rounded-[1.55rem] px-3 pb-[calc(1.5rem+12px)] pt-5 sm:px-5 sm:pb-[calc(2rem+12px)] sm:pt-7">
        <span className="mushaf-page-corner mushaf-page-corner-tl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-tr" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-bl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-br" aria-hidden="true" />

        <div className="mushaf-page-meta mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gold-400/30 pb-3 text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-gold-600">
          {juzStartsHere ? (
            <>
              <span className="rounded-full border border-gold-400/35 bg-parchment-100/70 px-2.5 py-1 sm:hidden">
                {juz.number}. Cüz
              </span>
              <span className="hidden items-center sm:inline-flex" title={`${juz.number}. Cüz`}>
                <JuzRose number={juz.number} />
              </span>
            </>
          ) : (
            <span className="rounded-full border border-gold-400/35 bg-parchment-100/70 px-2.5 py-1">
              {juz.number}. Cüz
            </span>
          )}
          <span className="hidden items-center gap-2 text-ink-500 sm:inline-flex">
            <span className="h-px w-8 bg-gold-400/50" aria-hidden="true" />
            Mushaf · {page.p}. Sayfa
            <span className="h-px w-8 bg-gold-400/50" aria-hidden="true" />
          </span>
          <span className="rounded-full border border-gold-400/35 bg-parchment-100/70 px-2.5 py-1">
            {hizb.number}. Hizb
          </span>
        </div>

        {hasLines ? (
          <MushafLines
            meta={meta}
            page={page}
            activeVerseKey={activeVerseKey}
            playingVerseKey={playingVerseKey}
            onVerseSelect={onVerseAction ? (key) => {
              const verse = page.v.find((item) => item.k === key)
              if (verse) onVerseAction(verse)
            } : undefined}
          />
        ) : (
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
                    onInteract={onVerseAction ? () => onVerseAction(verse) : undefined}
                  />
                </div>
              )
            })}
          </div>
        )}

        {hasLines && showMeal && !specialPage && (
          <section className="mt-5 border-t border-gold-400/25 pt-4" aria-label="Sayfa meali">
            <p className="mb-2 text-center text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-gold-600">
              Satır Arası Meal
            </p>
            <div className="space-y-1">
              {page.v.map((verse) => {
                const playing = playingVerseKey === verse.k
                const active = activeVerseKey === verse.k
                return (
                  <article
                    key={verse.k}
                    data-meal-verse={verse.k}
                    data-verse-key={verse.k}
                    data-page={verse.p ?? ''}
                    data-playing={playing ? 'true' : undefined}
                    aria-current={playing ? 'true' : undefined}
                    onClick={() => {
                      if (!window.getSelection()?.toString()) onVerseAction?.(verse)
                    }}
                    className={`verse-block group flex cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 transition-colors ${
                      playing
                        ? 'verse-playing bg-emerald-soft/55 ring-1 ring-emerald-deep/20'
                        : active
                          ? 'bg-gold-200/35'
                          : ''
                    }`}
                  >
                    <p className="flex-1 border-r-2 border-gold-400/45 pr-3 text-right text-[0.86rem] leading-7 text-ink-700">
                      <span className="mr-2 inline-block rounded-md bg-emerald-soft/70 px-1.5 py-0.5 align-middle text-[0.62rem] font-extrabold tracking-wide text-emerald-deep">
                        {verse.s}:{verse.a}
                      </span>
                      {verse.tr}
                    </p>
                    {onBookmarkVerse && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onBookmarkVerse(verse)
                        }}
                        className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold-400/30 bg-cream/85 text-gold-600 opacity-70 shadow-sm transition hover:border-gold-500 hover:text-emerald-deep focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                        aria-label={`${verse.s}:${verse.a} ayetine yer imi ekle`}
                        title="Bu ayete yer imi ekle"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <footer className="mt-5 flex items-center justify-center gap-3 border-t border-gold-400/25 pt-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-400/70" aria-hidden="true" />
          <span className="font-display text-sm font-bold tabular-nums text-ink-500">{page.p}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-400/70" aria-hidden="true" />
        </footer>
      </div>
    </div>
  )
}
