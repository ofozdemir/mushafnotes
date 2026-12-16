import { Bookmark } from 'lucide-react'
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { basmalaLine } from '../lib/arabic'
import type { MushafToken, QuranMeta, QuranPageData, SurahMeta } from '../lib/quran'
import { useVerseTap } from '../lib/useVerseTap'
import { AyahRose } from './Ornaments'

interface MushafLinesProps {
  meta: QuranMeta
  page: QuranPageData
  activeVerseKey?: string
  playingVerseKey?: string
  bookmarkedVerseKeys?: ReadonlySet<string>
  onVerseSelect?: (verseKey: string) => void
}

interface BannerSlot {
  surah: SurahMeta
  span: number
}

function MushafSurahHeading({ surah, span }: { surah: SurahMeta; span: number }) {
  const showBasmala = surah.number !== 1 && surah.number !== 9
  if (span <= 1) {
    return (
      <div className="mushaf-surah-heading mushaf-surah-heading-inline relative flex min-h-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-lg border border-gold-400/55 bg-gradient-to-b from-[#fbf3e2] to-[#f1dfbe] px-3 pb-3 pt-2 text-center shadow-[inset_0_0_0_2px_#fffdf8]">
        <p lang="ar" dir="rtl" className="font-arabic shrink-0 text-[clamp(0.95rem,2.8cqw,1.35rem)] leading-[1.7] text-emerald-deep">
          سُورَةُ {surah.arabicName}
        </p>
        <p className="shrink-0 text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-ink-500">
          {surah.name} Sûresi
        </p>
        {showBasmala && (
          <p
            lang="ar"
            dir="rtl"
            className="mushaf-surah-basmala font-arabic whitespace-nowrap text-[clamp(0.78rem,2.1cqw,1.15rem)] text-ink-900 sm:border-r sm:border-gold-400/40 sm:pr-2"
          >
            {basmalaLine()}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="mushaf-surah-heading mushaf-surah-heading-stacked relative flex min-h-full flex-col items-center justify-center gap-1 rounded-xl border border-gold-400/60 bg-gradient-to-b from-[#fbf3e2] via-[#f5e8cf] to-[#f1dfbe] px-8 pb-6 pt-2 text-center shadow-[inset_0_0_0_2px_#fffdf8]">
      <span className="mushaf-surah-ornament left-2" aria-hidden="true">
        <svg viewBox="0 0 24 40" className="h-full w-auto" fill="none">
          <path d="M12 2l4 8-4 8-4-8z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 18l5 9-5 11-5-11z" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="12" cy="9" r="1.8" fill="currentColor" fillOpacity=".6" />
        </svg>
      </span>
      <span className="mushaf-surah-ornament right-2" aria-hidden="true">
        <svg viewBox="0 0 24 40" className="h-full w-auto" fill="none">
          <path d="M12 2l4 8-4 8-4-8z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 18l5 9-5 11-5-11z" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="12" cy="9" r="1.8" fill="currentColor" fillOpacity=".6" />
        </svg>
      </span>
      <div className="flex items-center gap-2">
        <span className="h-px w-6 bg-gold-400/70 sm:w-8" aria-hidden="true" />
        <p
          lang="ar"
          dir="rtl"
          className="font-arabic text-[clamp(1.45rem,4.2cqw,2rem)] leading-[1.55] text-emerald-deep"
        >
          سُورَةُ {surah.arabicName}
        </p>
        <span className="h-px w-6 bg-gold-400/70 sm:w-8" aria-hidden="true" />
      </div>
      <p className="mt-[6px] text-[0.58rem] font-extrabold uppercase leading-none tracking-[0.14em] text-ink-500 sm:text-[0.64rem]">
        {surah.name} Sûresi · {surah.number}
      </p>
      {showBasmala && (
        <p
          lang="ar"
          dir="rtl"
          className="mushaf-surah-basmala font-arabic text-[clamp(1.35rem,3.9cqw,1.9rem)] text-ink-900"
        >
          {basmalaLine()}
        </p>
      )}
    </div>
  )
}

function TokenSpan({
  token,
  pageNo,
  firstInVerse,
  lineIndex,
  tokenIndex,
  active,
  playing,
  bookmarked,
  onSelect,
}: {
  token: MushafToken
  pageNo: number
  firstInVerse: boolean
  lineIndex: number
  tokenIndex: number
  active: boolean
  playing: boolean
  bookmarked: boolean
  onSelect?: () => void
}) {
  const verseNo = Number(token.k.split(':')[1])
  const tapHandlers = useVerseTap(onSelect)
  const highlight = playing
    ? 'mushaf-token-playing inline-block rounded-sm bg-emerald-600/12 py-[1px] leading-normal dark:bg-emerald-800/35 dark:text-[#f5f0e6]'
    : active
      ? 'mushaf-token-active inline-block rounded-sm bg-emerald-600/12 py-[1px] leading-normal dark:bg-emerald-800/35 dark:text-[#f5f0e6]'
      : ''
  return (
    <span
      key={`${lineIndex}-${tokenIndex}`}
      id={firstInVerse ? `ayet-${token.k.replace(':', '-')}` : undefined}
      data-verse-key={token.k}
      data-page={pageNo}
      data-playing={playing ? 'true' : undefined}
      aria-current={playing ? 'true' : undefined}
      className={`mushaf-token ${highlight}`}
      {...tapHandlers}
    >
      {token.e ? (
        <span className="inline-flex items-center [vertical-align:-0.3em]">
          <AyahRose number={verseNo} />
          {bookmarked && (
            <Bookmark
              className="ms-0.5 inline-block h-[0.78em] w-[0.78em] shrink-0 fill-red-600 text-red-600"
              role="img"
              aria-label="Yer imli ayet"
            />
          )}
        </span>
      ) : (
        (token.t ?? '')
      )}
    </span>
  )
}

export function MushafLines({
  meta,
  page,
  activeVerseKey,
  playingVerseKey,
  bookmarkedVerseKeys,
  onVerseSelect,
}: MushafLinesProps) {
  const lines = page.l ?? []
  const special = page.p === 1 || page.p === 2
  const rowCount = special ? 8 : 15
  const gridRef = useRef<HTMLDivElement>(null)
  const [centeredLines, setCenteredLines] = useState<ReadonlySet<number>>(() => new Set())
  const surahMap = new Map(meta.surahs.map((surah) => [surah.number, surah]))

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    let cancelled = false
    let lastWidth = 0
    let rafId = 0

    const fitLines = () => {
      const availableWidth = grid.clientWidth
      if (!availableWidth) return
      lastWidth = availableWidth
      const lineElements = Array.from(
        grid.querySelectorAll<HTMLElement>('.mushaf-line-text'),
      )
      const currentFit = Number(grid.style.getPropertyValue('--mushaf-fit')) || 1
      let maxNatural = 0
      let available = 0
      const metrics: Array<{
        line: HTMLElement
        natural: number
        width: number
        surahEnd: boolean
      }> = []
      for (const line of lineElements) {
        const inner = line.firstElementChild as HTMLElement | null
        if (!inner) continue
        const tokens = Array.from(
          inner.querySelectorAll<HTMLElement>('.mushaf-token'),
        )
        if (tokens.length === 0) continue
        const width = line.clientWidth
        if (width > 0) available = width
        const gap = Number.parseFloat(getComputedStyle(inner).columnGap) || 0
        let naturalCurrent = gap * Math.max(0, tokens.length - 1)
        for (const token of tokens) {
          naturalCurrent += token.getBoundingClientRect().width
        }
        const natural = naturalCurrent / currentFit
        maxNatural = Math.max(maxNatural, natural)
        metrics.push({
          line,
          natural,
          width: width || availableWidth,
          surahEnd: line.dataset.surahEnd === 'true',
        })
      }
      const fit =
        maxNatural > 0 && available > 0 && maxNatural > available
          ? Math.max(0.4, (available - 2) / maxNatural)
          : 1
      const next = fit.toFixed(4)
      if (grid.style.getPropertyValue('--mushaf-fit') !== next) {
        grid.style.setProperty('--mushaf-fit', next)
      }
      const nextCentered = new Set<number>()
      if (!special) {
        for (const item of metrics) {
          if (!item.surahEnd) continue
          if (item.natural * fit < item.width * 0.65) {
            nextCentered.add(Number(item.line.dataset.lineIndex))
          }
        }
      }
      setCenteredLines((previous) => {
        if (previous.size === nextCentered.size) {
          let same = true
          for (const value of nextCentered) {
            if (!previous.has(value)) {
              same = false
              break
            }
          }
          if (same) return previous
        }
        return nextCentered
      })
    }

    const scheduleFit = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        if (!cancelled) fitLines()
      })
    }

    fitLines()
    const observer = new ResizeObserver(() => {
      // Height changes from --mushaf-fit must not re-trigger fitting; only
      // width changes require a new measurement, deferred out of the
      // ResizeObserver delivery cycle to avoid loop errors.
      if (grid.clientWidth !== lastWidth) scheduleFit()
    })
    observer.observe(grid)
    void document.fonts?.ready.then(() => {
      if (!cancelled) scheduleFit()
    })

    return () => {
      cancelled = true
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [page.p, page.l, special])

  const firstLineByVerse = new Map<string, number>()
  const seenVerse = new Set<string>()
  lines.forEach((tokens, lineIndex) => {
    for (const token of tokens) {
      if (!firstLineByVerse.has(token.k)) firstLineByVerse.set(token.k, lineIndex)
    }
  })

  const bannerAt = new Map<number, BannerSlot>()
  const coveredLines = new Set<number>()
  for (const verse of page.v) {
    if (verse.a !== 1) continue
    const surah = surahMap.get(verse.s)
    const firstLine = firstLineByVerse.get(verse.k)
    if (!surah || firstLine === undefined) continue
    let previous = firstLine - 1
    while (previous >= 0 && (lines[previous]?.length ?? 0) === 0 && !bannerAt.has(previous)) {
      previous -= 1
    }
    const start = previous + 1
    const span = firstLine - start
    if (span > 0) {
      bannerAt.set(start, { surah, span })
      for (let index = start + 1; index < firstLine; index += 1) coveredLines.add(index)
    }
  }

  const marks = new Map<number, string[]>()
  const addMark = (verseKey: string, label: string) => {
    const line = firstLineByVerse.get(verseKey)
    if (line === undefined) return
    const list = marks.get(line) ?? []
    list.push(label)
    marks.set(line, list)
  }
  for (const juz of meta.juzs) {
    if (juz.firstPage === page.p) addMark(juz.firstVerse, `${juz.number}. Cüz`)
  }
  for (const hizb of meta.hizbs) {
    if (hizb.firstPage === page.p) addMark(hizb.firstVerse, `${hizb.number}. Hizb`)
  }

  const grid = (
    <div
      ref={gridRef}
      className={`mushaf-lines-grid relative grid w-full ${special ? 'is-special' : ''}`}
      style={{ '--mushaf-row-count': rowCount } as CSSProperties}
      dir="rtl"
    >
      {Array.from({ length: rowCount }, (_, lineIndex) => {
        if (coveredLines.has(lineIndex)) return null
        const banner = bannerAt.get(lineIndex)
        if (banner) {
          return (
            <div
              key={`banner-${lineIndex}`}
              style={{ gridRow: `${lineIndex + 1} / span ${banner.span}` }}
              className="py-0.5"
            >
              <MushafSurahHeading surah={banner.surah} span={banner.span} />
            </div>
          )
        }

        const tokens = lines[lineIndex] ?? []
        const lineMarks = marks.get(lineIndex)
        const endsSurah = tokens.some((token) => {
          if (!token.e) return false
          const [surahNo, ayahNo] = token.k.split(':').map(Number)
          const surah = surahMap.get(surahNo)
          return surah !== undefined && ayahNo === surah.versesCount
        })
        const centered = special || centeredLines.has(lineIndex)
        return (
          <div
            key={`line-${lineIndex}`}
            data-mushaf-line={lineIndex + 1}
            style={{ gridRow: lineIndex + 1 }}
            className="mushaf-line relative flex min-h-0 w-full items-center"
          >
            {lineMarks && (
              <span className="absolute -left-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-0.5 sm:flex">
                {lineMarks.map((label) => (
                  <span
                    key={label}
                    title={label}
                    aria-label={label}
                    className="inline-flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-gold-500 bg-gold-300"
                  />
                ))}
              </span>
            )}
            {tokens.length > 0 && (
              <p
                data-line-index={lineIndex}
                data-surah-end={endsSurah ? 'true' : undefined}
                className={`mushaf-line-text flex w-full items-center ${
                  centered ? 'justify-center' : 'justify-between'
                } text-ink-950 dark:text-[#f5f0e6]`}
                dir="rtl"
                lang="ar"
              >
                <span
                  className={`mushaf-line-inner flex w-full items-center ${
                    centered
                      ? 'justify-center gap-[0.3em]'
                      : 'justify-between gap-[0.14em]'
                  }`}
                >
                  {tokens.map((token, tokenIndex) => {
                    const firstInVerse = !seenVerse.has(token.k)
                    seenVerse.add(token.k)
                    return (
                      <Fragment key={`${lineIndex}-${tokenIndex}`}>
                        <TokenSpan
                          token={token}
                          pageNo={page.p}
                          firstInVerse={firstInVerse}
                          lineIndex={lineIndex}
                          tokenIndex={tokenIndex}
                          active={activeVerseKey === token.k}
                          playing={playingVerseKey === token.k}
                          bookmarked={bookmarkedVerseKeys?.has(token.k) ?? false}
                          onSelect={
                            onVerseSelect ? () => onVerseSelect(token.k) : undefined
                          }
                        />
                      </Fragment>
                    )
                  })}
                </span>
              </p>
            )}
          </div>
        )
      })}
    </div>
  )

  if (!special) return grid

  return (
    <div className="mushaf-special-frame relative">
      <span className="surah-banner-corner mushaf-special-corner mushaf-special-corner-tl" aria-hidden="true" />
      <span className="surah-banner-corner mushaf-special-corner mushaf-special-corner-tr" aria-hidden="true" />
      <span className="surah-banner-corner mushaf-special-corner mushaf-special-corner-bl" aria-hidden="true" />
      <span className="surah-banner-corner mushaf-special-corner mushaf-special-corner-br" aria-hidden="true" />
      {grid}
    </div>
  )
}
