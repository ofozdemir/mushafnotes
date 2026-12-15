import { BookOpen, NotebookPen } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent,
} from 'react'
import { AudioPanel } from '../audio/AudioPanel'
import { useQuranAudio } from '../audio/useQuranAudio'
import { CloudPanel } from '../cloud/CloudPanel'
import { subscribeSyncChanges } from '../cloud/syncBus'
import { useCloudSync } from '../cloud/useCloudSync'
import { getLastProgress, saveProgress, type BookmarkRecord } from '../db/database'
import { useBookmarks } from '../hooks/useBookmarks'
import { useReaderSettings, type ReadingMode } from '../hooks/useReaderSettings'
import {
  findSurahForVerse,
  juzForPage,
  loadMeta,
  loadPage,
  PAGE_COUNT,
  pageForVerse,
  surahAtPage,
  type JuzMeta,
  type QuranMeta,
  type QuranPageData,
  type SurahMeta,
  type Verse,
} from '../lib/quran'
import { parseReaderRoute } from '../lib/readerRoute'
import { BookmarkDialog, type BookmarkDraft } from '../notebook/BookmarkDialog'
import { NotebookPanel, type NotebookTarget } from '../notebook/NotebookPanel'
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
  const cloud = useCloudSync()
  const [cloudOpen, setCloudOpen] = useState(false)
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
  const [mobileView, setMobileView] = useState<'reader' | 'notebook'>('reader')
  const [notebookWidth, setNotebookWidth] = useState(() => {
    try {
      const saved = Number(window.localStorage.getItem('mushafnotes.notebookWidth'))
      if (Number.isFinite(saved) && saved >= 280) {
        return Math.min(saved, Math.max(280, window.innerWidth * 0.5))
      }
    } catch {
      // localStorage kullanılamıyorsa varsayılan genişlik kullanılır.
    }
    return 368
  })
  const resizeStateRef = useRef<{ startX: number; startWidth: number } | null>(null)

  const { bookmarks, add: addBookmark, remove: deleteBookmark } = useBookmarks()
  const [bookmarkDraft, setBookmarkDraft] = useState<BookmarkDraft | null>(null)
  const [notebookTarget, setNotebookTarget] = useState<NotebookTarget | null>(null)
  const [mushafTarget, setMushafTarget] = useState<{ page: number; verseKey: string } | null>(null)
  const [highlightVerseKey, setHighlightVerseKey] = useState<string | undefined>(undefined)
  const [toast, setToast] = useState<string | null>(null)
  const [audioOpen, setAudioOpen] = useState(false)

  const initialRouteRef = useRef(parseReaderRoute(window.location.pathname, window.location.search))
  const nextSessionRef = useRef(1)
  const userNavigatedRef = useRef(false)
  const progressDirtyRef = useRef(false)
  const [progressSyncNonce, setProgressSyncNonce] = useState(0)

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  const audioStartVerseKey =
    currentVerseKey ?? pageData?.v[0]?.k ?? (currentSurah ? `${currentSurah}:1` : '1:1')
  const audio = useQuranAudio({
    meta,
    reciterId: settings.reciterId,
    startVerseKey: audioStartVerseKey,
    onNotice: showToast,
  })
  const followVerseKey = audio.isPlaying && audio.followEnabled ? audio.currentVerseKey : undefined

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
      progressDirtyRef.current = false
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

  // Kullanıcı kaynaklı konum değişimlerini debounce ile kaydet.
  useEffect(() => {
    if (!initialized || !progressDirtyRef.current) return
    const timer = window.setTimeout(() => {
      progressDirtyRef.current = false
      void saveProgress(currentPage, currentSurah, currentVerseKey)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [initialized, currentPage, currentSurah, currentVerseKey])

  // Buluttan daha yeni bir okuma konumu geldiğinde uygula.
  useEffect(() => {
    return subscribeSyncChanges((source, detail) => {
      if (source === 'remote' && detail?.progressUpdated) {
        setProgressSyncNonce((value) => value + 1)
      }
    })
  }, [])

  useEffect(() => {
    if (!progressSyncNonce || !initialized || !meta || userNavigatedRef.current) return
    const route = initialRouteRef.current ?? {}
    if (route.page !== undefined || route.surah !== undefined) return
    let cancelled = false
    void getLastProgress().then((last) => {
      if (cancelled || !last || userNavigatedRef.current) return
      const page = clampPage(last.page)
      const surahFromPage = surahAtPage(meta, page)?.number
      const surah =
        last.surah && last.surah >= 1 && last.surah <= 114
          ? last.surah
          : (surahFromPage ?? 1)
      progressDirtyRef.current = false
      setCurrentPage(page)
      setCurrentSurah(surah)
      setCurrentVerseKey(last.verseKey)
      if (mode === 'scroll') {
        setScrollStart({ surah, verse: last.verseKey, session: nextSessionRef.current++ })
      }
    })
    return () => {
      cancelled = true
    }
  }, [progressSyncNonce, initialized, meta, mode])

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
    userNavigatedRef.current = true
    progressDirtyRef.current = true
    setCurrentPage(clampPage(page))
    setCurrentVerseKey(undefined)
    setMushafTarget(null)
    setHighlightVerseKey(undefined)
    setMobileCatalogOpen(false)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])

  // Yer imiyle hedeflenen Mushaf ayetine kaydır ve vurgula.
  useEffect(() => {
    if (!mushafTarget || mode !== 'mushaf' || !pageData || pageData.p !== mushafTarget.page) return
    let cancelled = false
    const { verseKey } = mushafTarget
    const timer = window.setTimeout(() => {
      if (cancelled) return
      const element = document.getElementById(`ayet-${verseKey.replace(':', '-')}`)
      element?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      setHighlightVerseKey(verseKey)
      setMushafTarget(null)
    }, 160)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [mushafTarget, mode, pageData])

  useEffect(() => {
    if (!highlightVerseKey) return
    const timer = window.setTimeout(() => setHighlightVerseKey(undefined), 3400)
    return () => window.clearTimeout(timer)
  }, [highlightVerseKey])

  // Seslendirme takibi: okunan ayet görünen sayfada değilse ilgili sayfaya geç.
  useEffect(() => {
    if (mode !== 'mushaf' || !followVerseKey) return

    const onCurrentPage = pageData?.v.some((verse) => verse.k === followVerseKey) ?? false
    if (!onCurrentPage) {
      let cancelled = false
      void pageForVerse(followVerseKey).then((page) => {
        if (cancelled || !page) return
        setCurrentPage((previous) => (previous === page ? previous : clampPage(page)))
      })
      return () => {
        cancelled = true
      }
    }

    const timer = window.setTimeout(() => {
      const element = document.getElementById(`ayet-${followVerseKey.replace(':', '-')}`)
      element?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 100)
    return () => window.clearTimeout(timer)
  }, [mode, followVerseKey, pageData])

  const handleBookmarkVerse = useCallback(
    (verse: Verse) => {
      setBookmarkDraft({
        page: verse.p ?? currentPage,
        surah: verse.s,
        verseKey: verse.k,
        defaultName: `${verse.s}:${verse.a} ayeti`,
      })
    },
    [currentPage],
  )

  const handleBookmarkLine = useCallback((page: number, line: number) => {
    setBookmarkDraft({
      page,
      line,
      defaultName: `${page}. sayfa · Defter satırı ${line + 1}`,
    })
  }, [])

  const handleSaveBookmark = useCallback(
    async (name: string) => {
      const draft = bookmarkDraft
      if (!draft) return
      setBookmarkDraft(null)
      await addBookmark({
        name,
        page: draft.page,
        surah: draft.surah,
        verseKey: draft.verseKey,
        line: draft.line,
      })
      showToast('Yer imi kaydedildi')
    },
    [bookmarkDraft, addBookmark, showToast],
  )

  const handleDeleteBookmark = useCallback(
    (id: number) => {
      void deleteBookmark(id)
      showToast('Yer imi silindi')
    },
    [deleteBookmark, showToast],
  )

  const goToSurah = useCallback((surah: number, verse?: string, page?: number) => {
    userNavigatedRef.current = true
    progressDirtyRef.current = true
    setCurrentSurah(surah)
    setCurrentVerseKey(verse)
    if (page) setCurrentPage(page)
    setScrollStart({ surah, verse, session: nextSessionRef.current++ })
    setMobileCatalogOpen(false)
  }, [])

  const handleOpenBookmark = useCallback(
    (bookmark: BookmarkRecord) => {
      setMobileCatalogOpen(false)
      if (bookmark.line !== undefined) {
        setNotebookTarget({ page: bookmark.page, line: bookmark.line, nonce: Date.now() })
      }
      if (mode === 'mushaf') {
        setMobileView(bookmark.line !== undefined && !bookmark.verseKey ? 'notebook' : 'reader')
        goToPage(bookmark.page)
        if (bookmark.verseKey) {
          setMushafTarget({ page: bookmark.page, verseKey: bookmark.verseKey })
          setHighlightVerseKey(bookmark.verseKey)
        }
        return
      }
      const surah =
        bookmark.surah ??
        (bookmark.verseKey ? Number(bookmark.verseKey.split(':')[0]) : undefined) ??
        (meta ? surahAtPage(meta, bookmark.page)?.number : undefined) ??
        1
      if (bookmark.line !== undefined && !bookmark.verseKey) setMobileView('notebook')
      else setMobileView('reader')
      goToSurah(surah, bookmark.verseKey, bookmark.page)
    },
    [mode, meta, goToPage, goToSurah],
  )

  const handleModeChange = useCallback(
    (nextMode: ReadingMode) => {
      if (nextMode === mode) return
      userNavigatedRef.current = true
      progressDirtyRef.current = true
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

  const handlePositionChange = useCallback(
    (surah: number, page: number, verseKey: string, userInitiated: boolean) => {
      if (userInitiated) {
        userNavigatedRef.current = true
        progressDirtyRef.current = true
      }
      setCurrentSurah((previous) => (previous === surah ? previous : surah))
      setCurrentPage((previous) => (previous === page ? previous : page))
      setCurrentVerseKey((previous) => (previous === verseKey ? previous : verseKey))
    },
    [],
  )

  // Mobil yatay kaydırma ile Mushaf sayfası çevirme (RTL: soldan sağa = sonraki).
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const handleMushafTouchStart = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      if (mode !== 'mushaf') return
      const target = event.target as HTMLElement | null
      if (
        target?.closest('input, textarea, select, button, a, [contenteditable="true"]')
      ) {
        touchStartRef.current = null
        return
      }
      const touch = event.touches[0]
      touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null
    },
    [mode],
  )

  const handleMushafTouchEnd = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current
      touchStartRef.current = null
      if (!start || mode !== 'mushaf') return
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return
      if (dx > 0) {
        if (currentPage >= PAGE_COUNT) return
        userNavigatedRef.current = true
        progressDirtyRef.current = true
        setCurrentPage((page) => Math.min(PAGE_COUNT, page + 1))
      } else {
        if (currentPage <= 1) return
        userNavigatedRef.current = true
        progressDirtyRef.current = true
        setCurrentPage((page) => Math.max(1, page - 1))
      }
    },
    [mode, currentPage],
  )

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
        userNavigatedRef.current = true
        progressDirtyRef.current = true
        setCurrentPage((page) => Math.min(PAGE_COUNT, page + 1))
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        userNavigatedRef.current = true
        progressDirtyRef.current = true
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

  const clampNotebookWidth = useCallback((value: number) => {
    const max = Math.min(640, Math.max(300, window.innerWidth * 0.52))
    return Math.min(max, Math.max(280, Math.round(value)))
  }, [])

  const handleResizePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault()
      resizeStateRef.current = { startX: event.clientX, startWidth: notebookWidth }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [notebookWidth],
  )

  const handleResizePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const state = resizeStateRef.current
      if (!state) return
      // Defter sağda: ayırıcıyı sola çekmek defteri genişletir.
      const delta = state.startX - event.clientX
      setNotebookWidth(clampNotebookWidth(state.startWidth + delta))
    },
    [clampNotebookWidth],
  )

  const handleResizePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!resizeStateRef.current) return
      resizeStateRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      try {
        window.localStorage.setItem('mushafnotes.notebookWidth', String(notebookWidth))
      } catch {
        // Kaydedilemezse oturum süresince genişlik korunur.
      }
    },
    [notebookWidth],
  )

  const handleResizeKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const step = event.key === 'ArrowLeft' ? 24 : -24
      setNotebookWidth((width) => {
        const next = clampNotebookWidth(width + step)
        try {
          window.localStorage.setItem('mushafnotes.notebookWidth', String(next))
        } catch {
          // Kaydedilemezse oturum süresince genişlik korunur.
        }
        return next
      })
    },
    [clampNotebookWidth],
  )

  const handleToggleAudio = useCallback(() => setAudioOpen((open) => !open), [])
  const handleCloseAudio = useCallback(() => setAudioOpen(false), [])
  const handleToggleCloud = useCallback(() => setCloudOpen((open) => !open), [])
  const handleCloseCloud = useCallback(() => setCloudOpen(false), [])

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

  const audioVerse = audio.currentVerseKey
    ? findSurahForVerse(meta, audio.currentVerseKey)
    : undefined
  const audioVerseLabel =
    audioVerse?.info && Number.isFinite(audioVerse.ayah)
      ? `${audioVerse.info.name} · ${audioVerse.surah}:${audioVerse.ayah}`
      : undefined

  const catalogProps = {
    meta,
    currentPage,
    currentSurah: activeSurahNumber,
    bookmarks,
    onSelectSurah: handleSelectSurah,
    onSelectJuz: handleSelectJuz,
    onSelectPage: (page: number) => void handleSelectPage(page),
    onOpenBookmark: handleOpenBookmark,
    onDeleteBookmark: handleDeleteBookmark,
  }

  const notebookProps = {
    page: currentPage,
    surahName: activeSurah?.name,
    font: settings.notebookFont,
    onFontChange: (font: typeof settings.notebookFont) => updateSettings({ notebookFont: font }),
    target: notebookTarget,
    onBookmarkLine: handleBookmarkLine,
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_12%_0%,rgba(220,189,120,0.18),transparent_38%),radial-gradient(circle_at_88%_10%,rgba(28,106,83,0.08),transparent_34%),linear-gradient(180deg,#fdfaf3_0%,#f7eedc_100%)]">
      <ReaderHeader
        mode={mode}
        showMeal={settings.showMeal}
        catalogOpen={isDesktop ? desktopCatalogOpen : mobileCatalogOpen}
        audioOpen={audioOpen}
        audioPlaying={audio.isPlaying}
        cloudOpen={cloudOpen}
        cloudConfigured={cloud.configured}
        cloudSignedIn={cloud.signedIn}
        cloudStatus={cloud.status}
        title={headerTitle}
        subtitle={headerSubtitle}
        onModeChange={handleModeChange}
        onToggleMeal={() => updateSettings({ showMeal: !settings.showMeal })}
        onToggleCatalog={handleToggleCatalog}
        onToggleAudio={handleToggleAudio}
        onToggleCloud={handleToggleCloud}
      />

      {audioOpen && (
        <AudioPanel
          reciterId={settings.reciterId}
          isOnline={audio.isOnline}
          isPlaying={audio.isPlaying}
          isLoading={audio.isLoading}
          currentVerseLabel={audioVerseLabel}
          currentTime={audio.currentTime}
          duration={audio.duration}
          playbackRate={audio.playbackRate}
          followEnabled={audio.followEnabled}
          canPrevious={audio.canPrevious}
          canNext={audio.canNext}
          error={audio.error}
          onClose={handleCloseAudio}
          onTogglePlay={audio.togglePlay}
          onPrevious={audio.previous}
          onNext={audio.next}
          onReciterChange={(reciterId) => {
            updateSettings({ reciterId })
            audio.changeReciter(reciterId)
          }}
          onPlaybackRateChange={audio.setPlaybackRate}
          onToggleFollow={audio.toggleFollow}
          onSeek={audio.seek}
        />
      )}

      {cloudOpen && (
        <CloudPanel
          configured={cloud.configured}
          signedIn={cloud.signedIn}
          status={cloud.status}
          user={cloud.user}
          lastSyncedAt={cloud.lastSyncedAt}
          error={cloud.error}
          onClose={handleCloseCloud}
          onSignIn={cloud.signIn}
          onSignOut={cloud.signOut}
          onSyncNow={cloud.syncNow}
        />
      )}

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
          <div
            className="sticky top-[3.9rem] z-30 flex h-11 shrink-0 items-center gap-1 border-b border-gold-400/20 bg-parchment-50/95 px-3 backdrop-blur-xl lg:hidden"
            role="tablist"
            aria-label="Görünüm seçimi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'reader'}
              onClick={() => setMobileView('reader')}
              className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition ${
                mobileView === 'reader'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:bg-emerald-soft/60 hover:text-emerald-deep'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Mushaf
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'notebook'}
              onClick={() => setMobileView('notebook')}
              className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition ${
                mobileView === 'notebook'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:bg-emerald-soft/60 hover:text-emerald-deep'
              }`}
            >
              <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
              Defter
            </button>
          </div>

          <div
            className={`${
              !isDesktop && mobileView === 'notebook' ? 'hidden' : 'flex'
            } min-h-0 flex-1 flex-col`}
          >
            <div
              className="flex-1 py-4 sm:py-6"
              onTouchStart={handleMushafTouchStart}
              onTouchEnd={handleMushafTouchEnd}
              onTouchCancel={() => {
                touchStartRef.current = null
              }}
            >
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
                    <MushafPage
                      meta={meta}
                      page={pageData}
                      showMeal={settings.showMeal}
                      activeVerseKey={highlightVerseKey}
                      playingVerseKey={audio.currentVerseKey}
                      onBookmarkVerse={handleBookmarkVerse}
                    />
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
                    playingVerseKey={audio.currentVerseKey}
                    followVerseKey={followVerseKey}
                    onBookmarkVerse={handleBookmarkVerse}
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
          </div>

          {!isDesktop && mobileView === 'notebook' && (
            <div className="h-[calc(100dvh-6.65rem)] min-h-[26rem]">
              <NotebookPanel {...notebookProps} />
            </div>
          )}
        </main>

        {isDesktop && (
          <aside
            className="sticky top-[3.9rem] hidden h-[calc(100dvh-3.9rem)] shrink-0 self-start border-l border-gold-400/25 bg-[#fffdf8] lg:block"
            style={{ width: notebookWidth }}
          >
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Mushaf ve defter ayırıcısı"
              aria-valuenow={notebookWidth}
              aria-valuemin={280}
              aria-valuemax={640}
              tabIndex={0}
              title="Defter genişliğini ayarlamak için sürükleyin"
              onPointerDown={handleResizePointerDown}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              onKeyDown={handleResizeKeyDown}
              className="group absolute -left-2 top-0 z-20 flex h-full w-4 cursor-col-resize touch-none items-center justify-center outline-none"
            >
              <span className="h-16 w-1 rounded-full bg-gold-400/35 transition group-hover:bg-gold-500 group-focus-visible:bg-gold-500" />
            </div>
            <NotebookPanel {...notebookProps} />
          </aside>
        )}
      </div>

      {bookmarkDraft && (
        <BookmarkDialog
          key={`${bookmarkDraft.page}-${bookmarkDraft.verseKey ?? ''}-${bookmarkDraft.line ?? ''}-${bookmarkDraft.defaultName}`}
          draft={bookmarkDraft}
          onSave={(name) => void handleSaveBookmark(name)}
          onCancel={() => setBookmarkDraft(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-gold-400/45 bg-emerald-deep px-4 py-2 text-xs font-bold text-cream shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
