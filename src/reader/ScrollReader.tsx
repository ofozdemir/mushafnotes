import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { QuranMeta, SurahData, Verse } from '../lib/quran'
import { loadSurah } from '../lib/quran'
import { ErrorBlock, HizbMark, JuzMark, LoadingBlock, PageDivider, SurahBanner } from './Ornaments'
import { VerseView } from './VerseView'

function normalizeMealText(text: string) {
  return text.trim().replace(/\s+/g, ' ')
}

interface MealGroup {
  start: Verse
  end: Verse
}

interface ScrollReaderProps {
  meta: QuranMeta
  showMeal: boolean
  startSurah: number
  targetVerse?: string
  activeVerseKey?: string
  playingVerseKey?: string
  bookmarkedVerseKeys?: ReadonlySet<string>
  followVerseKey?: string
  colorLafzatullah?: boolean
  onVerseAction?: (verse: Verse) => void
  onPositionChange: (
    surah: number,
    page: number,
    verseKey: string,
    userInitiated: boolean,
  ) => void
}

export function ScrollReader({
  meta,
  showMeal,
  startSurah,
  targetVerse,
  activeVerseKey,
  playingVerseKey,
  bookmarkedVerseKeys,
  followVerseKey,
  colorLafzatullah = true,
  onVerseAction,
  onPositionChange,
}: ScrollReaderProps) {
  const [loaded, setLoaded] = useState<SurahData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const loadingNextRef = useRef(false)
  const initialScrollDoneRef = useRef(false)
  const lastFollowKeyRef = useRef<string | null>(null)
  const userScrollIntentRef = useRef(0)
  const [highlightKey, setHighlightKey] = useState<string | null>(null)

  // Başlangıç suresi değişince akışı sıfırla.
  useEffect(() => {
    let active = true
    initialScrollDoneRef.current = false
    loadingNextRef.current = false
    userScrollIntentRef.current = 0
    setLoaded([])
    setLoading(true)
    setError(null)

    loadSurah(startSurah)
      .then((data) => {
        if (!active) return
        setLoaded([data])
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata')
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [startSurah, reloadToken])

  const loadNext = useCallback(async () => {
    if (loadingNextRef.current) return
    const currentLast = loaded[loaded.length - 1]
    if (!currentLast || currentLast.number >= 114) return

    loadingNextRef.current = true
    try {
      const next = await loadSurah(currentLast.number + 1)
      setLoaded((previous) => {
        if (previous.some((item) => item.number === next.number)) return previous
        return [...previous, next]
      })
    } catch {
      // Sonraki sure yüklenemezse mevcut içerik görünmeye devam eder.
    } finally {
      loadingNextRef.current = false
    }
  }, [loaded])

  // İlk sure yüklendiğinde hedef ayete veya sayfa başına konumlan.
  useEffect(() => {
    if (loading || loaded.length === 0 || initialScrollDoneRef.current) return
    if (loaded[0].number !== startSurah) return
    initialScrollDoneRef.current = true

    if (targetVerse) {
      const timer = window.setTimeout(() => {
        const element = document.getElementById(`ayet-${targetVerse.replace(':', '-')}`)
        if (element) {
          element.scrollIntoView({ block: 'start', behavior: 'smooth' })
          setHighlightKey(targetVerse)
          window.setTimeout(() => setHighlightKey(null), 3200)
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' })
        }
      }, 120)
      return () => window.clearTimeout(timer)
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [loaded, loading, startSurah, targetVerse])

  // Seslendirme takibi: okunan ayetin suresi yüklü değilse getir ve ayeti görünüme kaydır.
  useEffect(() => {
    if (!followVerseKey) {
      lastFollowKeyRef.current = null
      return
    }
    const surahNumber = Number(followVerseKey.split(':')[0])
    if (!Number.isFinite(surahNumber)) return

    if (!loaded.some((item) => item.number === surahNumber)) {
      let cancelled = false
      loadSurah(surahNumber)
        .then((data) => {
          if (cancelled) return
          setLoaded((items) => {
            if (items.some((item) => item.number === data.number)) return items
            return [...items, data].sort((a, b) => a.number - b.number)
          })
        })
        .catch(() => undefined)
      return () => {
        cancelled = true
      }
    }

    if (lastFollowKeyRef.current === followVerseKey) return
    const timer = window.setTimeout(() => {
      const element = document.getElementById(`ayet-${followVerseKey.replace(':', '-')}`)
      if (!element) return
      element.scrollIntoView({ block: 'center', behavior: 'smooth' })
      lastFollowKeyRef.current = followVerseKey
    }, 140)
    return () => window.clearTimeout(timer)
  }, [followVerseKey, loaded])

  // Sonsuz akış: alt sensör görünür alana yaklaşınca sonraki sureyi yükle.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || loaded.length === 0 || loaded[loaded.length - 1].number >= 114) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadNext()
      },
      { rootMargin: '1400px 0px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [loaded, loadNext])

  // Görünürdeki ayete göre aktif sure/sayfa bildirimi.
  useEffect(() => {
    if (loaded.length === 0) return
    let frame = 0

    const update = (userInitiated: boolean) => {
      frame = 0
      const blocks = document.querySelectorAll<HTMLElement>('.verse-block[data-page]')
      let current: HTMLElement | null = null
      for (const block of blocks) {
        if (block.getBoundingClientRect().top <= 170) current = block
        else break
      }
      if (!current) return
      const key = current.dataset.verseKey
      const page = Number(current.dataset.page)
      if (!key) return
      const [surah] = key.split(':').map(Number)
      onPositionChange(
        surah,
        Number.isFinite(page) && page > 0 ? page : 1,
        key,
        userInitiated,
      )
    }

    const markUserScrollIntent = () => {
      userScrollIntentRef.current = Date.now()
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target?.closest('button, a, input, textarea, select, [contenteditable="true"]')
      ) {
        return
      }
      markUserScrollIntent()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'PageDown' ||
        event.key === 'PageUp' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        event.key === ' '
      ) {
        markUserScrollIntent()
      }
    }
    const onScroll = () => {
      if (frame) return
      const userInitiated = Date.now() - userScrollIntentRef.current < 1500
      frame = window.requestAnimationFrame(() => update(userInitiated))
    }

    update(false)
    window.addEventListener('wheel', markUserScrollIntent, { passive: true })
    window.addEventListener('touchmove', markUserScrollIntent, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('wheel', markUserScrollIntent)
      window.removeEventListener('touchmove', markUserScrollIntent)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [loaded, onPositionChange])

  const loadPrevious = async () => {
    const first = loaded[0]
    if (!first || first.number <= 1) return
    try {
      const previous = await loadSurah(first.number - 1)
      const beforeHeight = document.documentElement.scrollHeight
      const beforeScroll = window.scrollY
      setLoaded((items) => {
        if (items.some((item) => item.number === previous.number)) return items
        return [previous, ...items]
      })
      window.requestAnimationFrame(() => {
        const added = document.documentElement.scrollHeight - beforeHeight
        window.scrollTo({ top: beforeScroll + added, behavior: 'auto' })
      })
    } catch {
      // Önceki sure yüklenemezse mevcut akış korunur.
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <ErrorBlock message={error} onRetry={() => setReloadToken((value) => value + 1)} />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <LoadingBlock label="Sure yükleniyor…" />
      </div>
    )
  }

  const blocks: ReactNode[] = loaded.map((surah, surahIndex) => {
    const metaSurah = meta.surahs.find((item) => item.number === surah.number)
    const previousSurahLast = surahIndex > 0 ? loaded[surahIndex - 1].verses.at(-1) : undefined
    const firstVerse = surah.verses[0]
    const surahStartsNewPage =
      previousSurahLast?.p !== undefined &&
      firstVerse?.p !== undefined &&
      previousSurahLast.p !== firstVerse.p

    // Ardışık ayetlerde birebir aynı meal metnini tek blokta grupla; veri korunur,
    // yalnızca akış görünümünde tekrar eden meal satırları gizlenir.
    const mealGroups = new Map<string, MealGroup>()
    for (let start = 0; start < surah.verses.length; ) {
      let end = start
      const normalized = normalizeMealText(surah.verses[start].tr)
      while (
        normalized &&
        end + 1 < surah.verses.length &&
        normalizeMealText(surah.verses[end + 1].tr) === normalized
      ) {
        end += 1
      }
      for (let index = start; index <= end; index += 1) {
        mealGroups.set(surah.verses[index].k, {
          start: surah.verses[start],
          end: surah.verses[end],
        })
      }
      start = end + 1
    }

    return (
      <section
        key={`surah-${surah.number}`}
        data-surah={surah.number}
        className="scroll-mt-24"
        aria-label={`${surah.number}. sure: ${surah.name}`}
      >
        {firstVerse && surahStartsNewPage && <PageDivider page={firstVerse.p!} />}
        <SurahBanner surah={metaSurah ?? surah} showBasmala={surah.bismillahPre} />
        <div className="space-y-1">
          {surah.verses.map((verse, index) => {
            const previousVerse = index > 0 ? surah.verses[index - 1] : previousSurahLast
            const startsJuz = previousVerse !== undefined && previousVerse.j !== verse.j
            const startsHizb = previousVerse !== undefined && previousVerse.h !== verse.h
            const pageBreak =
              previousVerse !== undefined &&
              previousVerse.p !== undefined &&
              verse.p !== undefined &&
              previousVerse.p !== verse.p
            const mealGroup = mealGroups.get(verse.k)
            const showGroupedMeal = showMeal && mealGroup?.end.k === verse.k
            const mealLabel =
              mealGroup && mealGroup.start.k !== mealGroup.end.k
                ? `${verse.s}:${mealGroup.start.a}–${verse.a}`
                : undefined
            return (
              <div key={verse.k}>
                {pageBreak && index > 0 && <PageDivider page={verse.p!} />}
                {startsJuz && <JuzMark number={verse.j} />}
                {startsHizb && !startsJuz && <HizbMark number={verse.h} juz={verse.j} />}
                <VerseView
                  verse={verse}
                  showMeal={showGroupedMeal}
                  mealLabel={mealLabel}
                  active={activeVerseKey === verse.k || highlightKey === verse.k}
                  playing={playingVerseKey === verse.k}
                  bookmarked={bookmarkedVerseKeys?.has(verse.k) ?? false}
                  colorLafzatullah={colorLafzatullah}
                  onInteract={onVerseAction ? () => onVerseAction(verse) : undefined}
                />
              </div>
            )
          })}
        </div>
      </section>
    )
  })

  const first = loaded[0]
  const last = loaded[loaded.length - 1]

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-16 sm:px-6">
      {first && first.number > 1 && (
        <button
          type="button"
          onClick={() => void loadPrevious()}
          className="mx-auto mt-2 rounded-full border border-gold-400/40 bg-cream/80 px-4 py-2 text-xs font-bold text-emerald-deep transition hover:border-gold-500 hover:bg-cream"
        >
          Önceki sureyi yükle ({first.number - 1})
        </button>
      )}

      <div className="mushaf-page tezhip-frame relative rounded-[1.55rem] px-4 pb-7 pt-5 sm:px-8 sm:pb-9 sm:pt-7">
        <span className="mushaf-page-corner mushaf-page-corner-tl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-tr" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-bl" aria-hidden="true" />
        <span className="mushaf-page-corner mushaf-page-corner-br" aria-hidden="true" />
        {blocks}
      </div>

      <div ref={sentinelRef} className="flex justify-center py-6 text-xs font-semibold text-ink-500">
        {last && last.number < 114 ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold-400/35 border-t-emerald-deep" aria-hidden="true" />
            Sonraki sure yükleniyor…
          </span>
        ) : (
          <span className="rounded-full border border-gold-400/35 bg-cream/70 px-4 py-2">
            Kur'an-ı Kerim'in sonuna ulaştınız.
          </span>
        )}
      </div>
    </div>
  )
}
