import type { Verse } from '../lib/quran'
import { useVerseTap } from '../lib/useVerseTap'
import { AyahRose } from './Ornaments'

interface VerseViewProps {
  verse: Verse
  showMeal: boolean
  active?: boolean
  playing?: boolean
  onInteract?: () => void
}

export function VerseView({
  verse,
  showMeal,
  active = false,
  playing = false,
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
          ? 'verse-playing bg-emerald-soft/55 ring-1 ring-emerald-deep/20'
          : active
            ? 'bg-gold-200/35'
            : ''
      }`}
    >
      <p
        lang="ar"
        dir="rtl"
        className="font-arabic text-right text-[1.5rem] font-normal leading-[2.3] text-ink-950 sm:text-[1.72rem] sm:leading-[2.35]"
      >
        {verse.ar}
        <AyahRose number={verse.a} />
      </p>

      {showMeal && (
        <p className="mt-1.5 border-r-2 border-gold-400/45 pr-3 text-right text-[0.86rem] leading-7 text-ink-700 sm:text-[0.92rem] sm:leading-7">
          <span className="mr-2 inline-block rounded-md bg-emerald-soft/70 px-1.5 py-0.5 align-middle text-[0.62rem] font-extrabold tracking-wide text-emerald-deep">
            {verse.s}:{verse.a}
          </span>
          {verse.tr}
        </p>
      )}
    </article>
  )
}
