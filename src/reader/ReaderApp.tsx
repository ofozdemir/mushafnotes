import { useCallback, useEffect, useRef, useState } from 'react'
import { getLastProgress, saveProgress } from '../db/database'
import { useReaderSettings, type ReadingMode } from '../hooks/useReaderSettings'
import {
  juzForPage,
  loadMeta,
  loadPage,
  PAGE_COUNT,
  surahAtPage,
  type JuzMeta,
  type QuranMeta,
  type QuranPageData,
  type SurahMeta,
} from '../lib/quran'
import { parseReaderRoute } from '../lib/readerRoute'
import { CatalogSidebar } from './CatalogSidebar'
import { MushafPage } from './MushafPage'
import { ErrorBlock, LoadingBlock } from './Ornaments'
import { PageControls } from './PageControls'
import { ReaderHeader } from './ReaderHeader'
import { ScrollReader } from './ScrollReader'

interface ScrollStart {
  surah: number
  verse?: string
  session: number
}

const clampPage = (value: number) => Math.min(PAGE_COUNT, Math.max(1, Math.round(value)))

export function ReaderApp() {
  const { settings, updateSettings, loaded: settingsLoaded } = useReaderSettings()
  const [meta, setMeta] = useState<QuranMeta | null>(null)
  const [metaError, setMetaError] = useState<string | null>(null)
  const [metaReload, setMetaReload] = useState(0)

  const [initialized, setInitialized] = useState(false)
  const [mode, setMode] = useState<ReadingMode>('mushaf')
  const [currentPage, setCurrentPage] = useState(1)
  const [currentSurah, setCurrentSurah] = useState<number | undefined>(undefined)
  const [currentVerseKey, setCurrentVerseKey] = useState<string | undefined>(undefined)
  const [scrollStart, setScrollStart] = useState<ScrollStart | null>(null)

  const [pageData, setPageData] = useState<QuranPageData | null>(null)
  const [pageLoading, setPageLoading] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)
  const [pageReload, setPageReload] = useState(0)

  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const [desktopCatalogOpen, setDesktopCatalogOpen] = useState(true)
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false)

  const initialRouteRef = useRef(parseReaderRoute(window.location.pathname, window.location.search))
  const nextSessionRef = useRef(1)

  // Meta verisini yükle.
  useEffect(() => {
    let active = true
    setMeta(null)
    setMetaError(null)
    loadMeta()
      .then((data) => {
        if (active) setMeta(data)
      })
      .catch((error: unknown) => {
        if (active) setMetaError(error instanceof Error ? error.message : 'Bilinmeyen hata')
      })
    return () => {
      active = false
    }
  }, [metaReload])

  // İlk konumu rota, ayarlar ve son okunan yerden belirle.
  useEffect(() => {
    if (!meta || !settingsLoaded || initialized) return
    let cancelled = false

    const init = async () => {
      const route = initialRouteRef.current ?? {}
      if (route.mode === 'mushaf') {
        setMode('mushaf')
        setCurrentPage(clampPage(route.page ?? 1))
      } else if (route.mode === 'scroll') {
        const surah = route.surah ?? 1
        setMode('scroll')
        setCurrentSurah(surah)
        setCurrentPage(meta.surahs[surah - 1]?.pageStart ?? 1)
        setCurrentVerseKey(route.targetVerse)
        setScrollStart({ surah, verse: route.targetVerse, session: nextSessionRef.current++ })
      } else {
        const last = await getLastProgress()
        const page = clampPage(last?.page ?? 1)
        const surahFromPage = surahAtPage(meta, page)?.number
        const surah =
          last?.surah && last.surah >= 1 && last.surah <= 114 ? last.surah : (surahFromPage ?? 1)
        const initialMode = settings.readingMode
        setMode(initialMode)
        setCurrentPage(page)
        setCurrentSurah(surah)
        setCurrentVerseKey(last?.verseKey)
        if (initialMode === 'scroll') {
          setScrollStart({ surah, verse: last?.verseKey, session: nextSessionRef.current++ })
        }
      }
      if (!cancelled) setInitialized(true)
    }

    void init()
    return () => {
      cancelled = true
    }
  }, [meta, settingsLoaded, settings.readingMode, initialized])

  // URL'yi okuma durumuyla eşitle.
  useEffect(() => {
    if (!initialized || !meta) return
    const url =
      mode === 'mushaf' ? `/oku/sayfa/${currentPage}` : `/sure/${currentSurah ?? 1}`
    if (window.location.pathname !== url) {
      window.history.replaceState(null, '', url)
    }
  }, [initialized, meta, mode, currentPage, currentSurah])

  // Son okunan yeri debounce ile kaydet.
  useEffect(() => {
    if (!initialized) return
    const timer = window.setTimeout(() => {
      void saveProgress(currentPage, currentSurah, currentVerseKey)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [initialized, currentPage, currentSurah, currentVerseKey])

  // Mushaf sayfasını yükle.
  useEffect(() => {
    if (!initialized || mode !== 'mushaf') return
    let active = true
    setPageLoading(true)
    setPageError(null)

    loadPage(currentPage)
      .then((data) => {
        if (!active) return
        setPageData(data)
        setPageLoading(false)
        setCurrentSurah((previous) => data.v[0]?.s ?? previous)
        setCurrentVerseKey(data.v[0]?.k)
        window.scrollTo({ top: 0, behavior: 'auto' })
        if (currentPage > 1) void loadPage(currentPage - 1).catch(() => undefined)
        if (currentPage < PAGE_COUNT) void loadPage(currentPage + 1).catch(() => undefined)
      })
      .catch((error: unknown) => {
        if (!active) return
        setPageError(error instanceof Error ? error.message : 'Bilinmeyen hata')
        setPageLoading(false)
      })

    return () => {
      active = false
    }
    // currentSurah bilinçli olarak dışarıda: aksi hâlde sayfa yüklendikten sonra tekrar çalışır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized, mode, currentPage, pageReload])

  const closeMobileCatalog = useCallback(() => setMobileCatalogOpen(false), [])

  const goToPage = useCallback((page: number) => {
    setCurrentPage(clampPage(page))
    setCurrentVerseKey(undefined)
    setMobileCatalogOpen(false)
  }, [])

  const goToSurah = useCallback((surah: number, verse?: string, page?: number) => {
    setCurrentSurah(surah)
    setCurrentVerseKey(verse)
    if (page) setCurrentPage(page)
    setScrollStart({ surah, verse, session: nextSessionRef.current++ })
    setMobileCatalogOpen(false)
  }, [])

  const handleModeChange = useCallback(
    (nextMode: ReadingMode) => {
      if (nextMode === mode) return
      if (nextMode === 'scroll' && meta) {
        const surah = currentSurah ?? surahAtPage(meta, currentPage)?.number ?? 1
        setCurrentSurah(surah)
        setScrollStart({ surah, verse: undefined, session: nextSessionRef.current++ })
      }
      setMode(nextMode)
      updateSettings({ readingMode: nextMode })
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [mode, meta, currentPage, currentSurah, updateSettings],
  )

  const handleSelectSurah = useCallback(
    (surah: SurahMeta) => {
      if (mode === 'mushaf') {
        goToPage(surah.pageStart)
      } else {
        goToSurah(surah.number, undefined, surah.pageStart)
      }
    },
    [mode, goToPage, goToSurah],
  )

  const handleSelectJuz = useCallback(
    (juz: JuzMeta) => {
      if (mode === 'mushaf') {
        goToPage(juz.firstPage)
      } else {
        const surah = Number(juz.firstVerse.split(':')[0]) || 1
        goToSurah(surah, juz.firstVerse, juz.firstPage)
      }
    },
    [mode, goToPage, goToSurah],
  )

  const handleSelectPage = useCallback(
    async (page: number) => {
      if (mode === 'mushaf') {
        goToPage(page)
        return
      }
      setMobileCatalogOpen(false)
      try {
        const data = await loadPage(page)
        const first = data.v[0]
        if (!first) return
        goToSurah(first.s, first.k, page)
      } catch {
        // Sayfa yüklenemezse mevcut konum korunur.
      }
    },
    [mode, goToPage, goToSurah],
  )

  const handlePositionChange = useCallback((surah: number, page: number, verseKey: string) => {
    setCurrentSurah((previous) => (previous === surah ? previous : surah))
    setCurrentPage((previous) => (previous === page ? previous : page))
    setCurrentVerseKey((previous) => (previous === verseKey ? previous : verseKey))
  }, [])

  // Klavye ok tuşlarıyla sayfa çevirme.
  useEffect(() => {
    if (!initialized || mode !== 'mushaf') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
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
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setCurrentPage((page) => Math.min(PAGE_COUNT, page + 1))
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setCurrentPage((page) => Math.max(1, page - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [initialized, mode])

  // Mobil katalog açıkken arka plan kaydırmayı kilitle.
  useEffect(() => {
    if (!mobileCatalogOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileCatalogOpen])

  // Masaüstü/mobil kırılımını izle.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const onChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches)
      if (event.matches) setMobileCatalogOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const handleToggleCatalog = useCallback(() => {
    if (isDesktop) {
      setDesktopCatalogOpen((open) => !open)
    } else {
      setMobileCatalogOpen((open) => !open)
    }
  }, [isDesktop])

  if (metaError) {
    return (
      <div className="grid min-h-screen place-items-center bg-parchment-50 px-5">
        <div className="w-full max-w-md">
          <ErrorBlock message={metaError} onRetry={() => setMetaReload((value) => value + 1)} />
        </div>
      </div>
    )
  }

  if (!meta || !settingsLoaded || !initialized) {
    return (
      <div className="grid min-h-screen place-items-center bg-parchment-50 px-5">
        <div className="w-full max-w-md">
          <LoadingBlock label="Kur'an verisi hazırlanıyor…" />
        </div>
      </div>
    )
  }

  const activeSurahNumber = mode === 'mushaf' ? (pageData?.v[0]?.s ?? currentSurah) : currentSurah
  const activeSurah = meta.surahs.find((surah) => surah.number === activeSurahNumber)
  const currentJuz = juzForPage(meta, currentPage)

  const headerTitle =
    mode === 'mushaf'
      ? `${activeSurah?.name ?? 'Mushaf'} · ${currentPage}. Sayfa`
      : `${activeSurah?.name ?? 'Kur’an'} Sûresi`
  const headerSubtitle =
    mode === 'mushaf'
      ? `${currentJuz.number}. Cüz · 604 sayfalık Mushaf`
      : `${activeSurah?.revelationPlace ?? 'Kur’an'} · ${activeSurah?.versesCount ?? ''} ayet · Kesintisiz akış`

  const catalogProps = {
    meta,
    currentPage,
    currentSurah: activeSurahNumber,
    onSelectSurah: handleSelectSurah,
    onSelectJuz: handleSelectJuz,
    onSelectPage: (page: number) => void handleSelectPage(page),
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_12%_0%,rgba(220,189,120,0.18),transparent_38%),radial-gradient(circle_at_88%_10%,rgba(28,106,83,0.08),transparent_34%),linear-gradient(180deg,#fdfaf3_0%,#f7eedc_100%)]">
      <ReaderHeader
        mode={mode}
        showMeal={settings.showMeal}
        catalogOpen={isDesktop ? desktopCatalogOpen : mobileCatalogOpen}
        title={headerTitle}
        subtitle={headerSubtitle}
        onModeChange={handleModeChange}
        onToggleMeal={() => updateSettings({ showMeal: !settings.showMeal })}
        onToggleCatalog={handleToggleCatalog}
      />

      <div className="flex min-h-[calc(100dvh-3.9rem)]">
        <aside
          className={`hidden shrink-0 overflow-hidden border-r border-gold-400/25 bg-cream/75 transition-[width] duration-300 ease-out lg:block ${
            desktopCatalogOpen ? 'w-[19.5rem]' : 'w-0 border-r-0'
          }`}
          aria-hidden={!desktopCatalogOpen}
        >
          <div className="sticky top-[3.9rem] h-[calc(100dvh-3.9rem)] w-[19.5rem]">
            <CatalogSidebar
              {...catalogProps}
              onClose={() => setDesktopCatalogOpen(false)}
            />
          </div>
        </aside>

        {mobileCatalogOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
              aria-label="Kataloğu kapat"
              onClick={closeMobileCatalog}
            />
            <div className="catalog-drawer absolute inset-y-0 left-0 w-[min(21rem,88vw)] overflow-hidden border-r border-gold-400/40 shadow-2xl">
              <CatalogSidebar {...catalogProps} onClose={closeMobileCatalog} />
            </div>
          </div>
        )}

        <main className="flex min-h-[calc(100dvh-3.9rem)] min-w-0 flex-1 flex-col">
          <div className="flex-1 py-4 sm:py-6">
            {mode === 'mushaf' ? (
              <div key={currentPage} className="mushaf-page-enter">
                {pageError ? (
                  <div className="mx-auto max-w-3xl px-5 py-10">
                    <ErrorBlock
                      message={pageError}
                      onRetry={() => setPageReload((value) => value + 1)}
                    />
                  </div>
                ) : pageLoading || !pageData ? (
                  <div className="mx-auto max-w-3xl px-5 py-10">
                    <LoadingBlock label={`${currentPage}. sayfa yükleniyor…`} />
                  </div>
                ) : (
                  <MushafPage meta={meta} page={pageData} showMeal={settings.showMeal} />
                )}
              </div>
            ) : (
              scrollStart && (
                <ScrollReader
                  key={`${scrollStart.surah}-${scrollStart.verse ?? ''}-${scrollStart.session}`}
                  meta={meta}
                  showMeal={settings.showMeal}
                  startSurah={scrollStart.surah}
                  targetVerse={scrollStart.verse}
                  onPositionChange={handlePositionChange}
                />
              )
            )}
          </div>

          {mode === 'mushaf' && !pageError && !pageLoading && pageData && (
            <PageControls
              page={currentPage}
              pageCount={meta.pageCount}
              juz={currentJuz.number}
              surahName={activeSurah?.name}
              onNext={() => goToPage(currentPage + 1)}
              onPrevious={() => goToPage(currentPage - 1)}
            />
          )}
        </main>
      </div>
    </div>
  )
}
