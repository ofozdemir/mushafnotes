import { Bookmark } from 'lucide-react'
import type { Verse } from '../lib/quran'
import { useVerseTap } from '../lib/useVerseTap'
import { ArabicText } from './ArabicText'
import { AyahRose } from './Ornaments'

interface VerseViewProps {
  verse: Verse
  showMeal: boolean
  mealLabel?: string
  active?: boolean
  playing?: boolean
  bookmarked?: boolean
  colorLafzatullah?: boolean
  onInteract?: () => void
}

export function VerseView({
  verse,
  showMeal,
  mealLabel,
  active = false,
  playing = false,
  bookmarked = false,
  colorLafzatullah = true,
  onInteract,
}: VerseViewProps) {
  const anchor = `ayet-${verse.s}-${verse.a}`
  const tapHandlers = useVerseTap(onInteract)
  return (
    <article
      id={anchor}
      data-verse-key={verse.k}
      data-page={verse.p ?? ''}
      data-playing={playing ? 'true' : undefined}
      aria-current={playing ? 'true' : undefined}
      {...tapHandlers}
      className={`verse-block group relative cursor-pointer scroll-mt-28 rounded-xl px-1.5 py-2 transition-colors sm:px-2 ${
        playing
          ? 'verse-playing bg-emerald-soft/55 ring-1 ring-emerald-deep/20 dark:bg-emerald-800/45 dark:ring-amber-300/30'
          : active
            ? 'bg-gold-200/35 dark:bg-amber-400/15 dark:ring-1 dark:ring-amber-300/30'
            : ''
      }`}
    >
      <p
        lang="ar"
        dir="rtl"
        className="font-arabic text-right text-[1.5rem] font-normal leading-[2.3] text-ink-950 dark:text-[#f5f0e6] sm:text-[1.72rem] sm:leading-[2.35]"
      >
        <ArabicText text={verse.ar} colorize={colorLafzatullah} />
        <span className="inline-flex items-center [vertical-align:-0.4em]">
          <AyahRose number={verse.a} />
          {bookmarked && (
            <Bookmark
              className="ms-0.5 inline-block h-[0.82em] w-[0.82em] shrink-0 fill-red-600 text-red-600"
              role="img"
              aria-label="Yer imli ayet"
            />
          )}
        </span>
      </p>

      {showMeal && (
        <p className="mt-1.5 border-r-2 border-gold-400/45 pr-3 text-right text-[0.86rem] leading-7 text-ink-700 sm:text-[0.92rem] sm:leading-7">
          <span className="mr-2 inline-block rounded-md bg-emerald-soft/70 px-1.5 py-0.5 align-middle text-[0.62rem] font-extrabold tracking-wide text-emerald-deep">
            {mealLabel ?? `${verse.s}:${verse.a}`}
          </span>
          {bookmarked && (
            <Bookmark
              className="ms-1 inline-block h-3.5 w-3.5 shrink-0 align-middle fill-red-600 text-red-600"
              role="img"
              aria-label="Yer imli ayet"
            />
          )}
          {verse.tr}
        </p>
      )}
    </article>
  )
}
