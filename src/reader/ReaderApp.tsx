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
import { checkRemoteLastRead, syncNow } from '../cloud/syncEngine'
import { subscribeSyncChanges } from '../cloud/syncBus'
import { useCloudSync } from '../cloud/useCloudSync'
import {
  getLastProgress,
  getLocalLastRead,
  saveLastRead,
  type BookmarkRecord,
} from '../db/database'
import { useBookmarks } from '../hooks/useBookmarks'
import { useReaderSettings, type ReadingMode } from '../hooks/useReaderSettings'
import { useTheme } from '../hooks/useTheme'
import { useWakeLock } from '../hooks/useWakeLock'
import {
  dismissLastRead,
  getDeviceIdentity,
  getDismissedLastReadUpdatedAt,
  type LastRead,
} from '../lib/lastRead'
import {
  findSurahForVerse,
  juzForPage,
  loadMeta,
  loadPage,
  PAGE_COUNT,
  pageForVerse,
  surahAtPage,
  verseSurah,
  type JuzMeta,
  type QuranMeta,
  type QuranPageData,
  type SurahMeta,
  type Verse,
} from '../lib/quran'
import { parseReaderRoute } from '../lib/readerRoute'
import { PrayerTimesModal } from '../prayer/PrayerTimesModal'
import { BookmarkDialog, type BookmarkDraft } from '../notebook/BookmarkDialog'
import { createLineBookmarkName } from '../notebook/formatting'
import { NotebookPanel, type NotebookTarget } from '../notebook/NotebookPanel'
import { CatalogSidebar } from './CatalogSidebar'
import { ContinueReadingBanner } from './ContinueReadingBanner'
import { MobileBottomBar } from './MobileBottomBar'
import { MushafPage } from './MushafPage'
import { ErrorBlock, LoadingBlock } from './Ornaments'
import { MushafEdgeNav } from './MushafEdgeNav'
import { QiblaCompass } from './QiblaCompass'
import { ReaderHeader } from './ReaderHeader'
import { ScrollReader } from './ScrollReader'
import { SettingsPanel } from './SettingsPanel'
import { VerseActionSheet } from '../verse/VerseActionSheet'

interface ScrollStart {
  surah: number
  verse?: string
  session: number
}

const clampPage = (value: number) => Math.min(PAGE_COUNT, Math.max(1, Math.round(value)))

export function ReaderApp() {
  const { settings, updateSettings, loaded: settingsLoaded } = useReaderSettings()
  useTheme(settings.theme)
  useWakeLock(settingsLoaded && settings.wakeLockEnabled)
  const cloud = useCloudSync()
  const [cloudOpen, setCloudOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [qiblaOpen, setQiblaOpen] = useState(false)
  const [prayerOpen, setPrayerOpen] = useState(false)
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

  const [isWide, setIsWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const [isMobileControls, setIsMobileControls] = useState(() =>
    window.matchMedia('(max-width: 767px), (max-height: 540px), (pointer: coarse)').matches,
  )
  const isDesktop = isWide && !isMobileControls
  const [desktopCatalogOpen, setDesktopCatalogOpen] = useState(true)
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'reader' | 'notebook'>('reader')
  const [compactLandscape, setCompactLandscape] = useState(() =>
    window.matchMedia('(orientation: landscape) and (max-height: 540px)').matches,
  )
  const [mobileLandscape, setMobileLandscape] = useState(() =>
    window.matchMedia(
      '(orientation: landscape) and (max-height: 540px), (orientation: landscape) and (pointer: coarse) and (max-width: 1024px)',
    ).matches,
  )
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

  const {
    bookmarks,
    add: addBookmark,
    update: updateBookmark,
    remove: deleteBookmark,
  } = useBookmarks()
  const [bookmarkDraft, setBookmarkDraft] = useState<BookmarkDraft | null>(null)
  const [notebookTarget, setNotebookTarget] = useState<NotebookTarget | null>(null)
  const [mushafTarget, setMushafTarget] = useState<{ page: number; verseKey: string } | null>(null)
  const [highlightVerseKey, setHighlightVerseKey] = useState<string | undefined>(undefined)
  const [toast, setToast] = useState<string | null>(null)
  const [continueBanner, setContinueBanner] = useState<LastRead | null>(null)
  const [audioOpen, setAudioOpen] = useState(false)
  const [actionVerse, setActionVerse] = useState<Verse | null>(null)

  const initialRouteRef = useRef(parseReaderRoute(window.location.pathname, window.location.search))
  const nextSessionRef = useRef(1)
  const userNavigatedRef = useRef(false)
  const progressDirtyRef = useRef(false)
  const initializedRef = useRef(false)
  const currentPageRef = useRef(1)
  const currentSurahRef = useRef<number | undefined>(undefined)
  const currentVerseKeyRef = useRef<string | undefined>(undefined)
  const currentAyahRef = useRef(1)
  const deviceIdentityRef = useRef(getDeviceIdentity())

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  const audioStartVerseKey =
    currentVerseKey ??
    (mode === 'mushaf' && pageData?.p === currentPage
      ? pageData.v[0]?.k
      : currentSurah
        ? `${currentSurah}:1`
        : '1:1')
  const handleToggleFollow = useCallback(() => {
    updateSettings({ followEnabled: !settings.followEnabled })
  }, [settings.followEnabled, updateSettings])
  const audio = useQuranAudio({
    meta,
    reciterId: settings.reciterId,
    startVerseKey: audioStartVerseKey,
    followEnabled: settings.followEnabled,
    onToggleFollow: handleToggleFollow,
    onNotice: showToast,
  })
  const resetAudio = audio.reset
  const stopAudio = useCallback(() => {
    resetAudio()
    setAudioOpen(false)
  }, [resetAudio])
  const followVerseKey = audio.isPlaying && settings.followEnabled ? audio.currentVerseKey : undefined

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
      userNavigatedRef.current = false
      const route = initialRouteRef.current ?? {}
      if (route.mode === 'mushaf') {
        const page = clampPage(route.page ?? 1)
        setMode('mushaf')
        setCurrentPage(page)
        currentPageRef.current = page
        currentSurahRef.current = undefined
        currentVerseKeyRef.current = undefined
        currentAyahRef.current = 1
      } else if (route.mode === 'scroll') {
        const surah = route.surah ?? 1
        const page = meta.surahs[surah - 1]?.pageStart ?? 1
        setMode('scroll')
        setCurrentSurah(surah)
        setCurrentPage(page)
        setCurrentVerseKey(route.targetVerse)
        currentSurahRef.current = surah
        currentPageRef.current = page
        currentVerseKeyRef.current = route.targetVerse
        const parsed = route.targetVerse ? verseSurah(route.targetVerse) : null
        currentAyahRef.current = parsed && Number.isFinite(parsed.ayah) ? parsed.ayah : 1
        setScrollStart({ surah, verse: route.targetVerse, session: nextSessionRef.current++ })
      } else {
        const lastRead = await getLocalLastRead()
        const legacy = lastRead ? undefined : await getLastProgress()
        const page = clampPage(lastRead?.page ?? legacy?.page ?? 1)
        const surahFromPage = surahAtPage(meta, page)?.number
        const surah = lastRead
          ? lastRead.surahId >= 1 && lastRead.surahId <= 114
            ? lastRead.surahId
            : (surahFromPage ?? 1)
          : legacy?.surah && legacy.surah >= 1 && legacy.surah <= 114
            ? legacy.surah
            : (surahFromPage ?? 1)
        const verseKey = lastRead
          ? `${lastRead.surahId}:${lastRead.ayahNumber}`
          : legacy?.verseKey
        const initialMode = settings.readingMode
        setMode(initialMode)
        setCurrentPage(page)
        setCurrentSurah(surah)
        setCurrentVerseKey(verseKey)
        currentPageRef.current = page
        currentSurahRef.current = surah
        currentVerseKeyRef.current = verseKey
        const parsed = verseKey ? verseSurah(verseKey) : null
        currentAyahRef.current = parsed && Number.isFinite(parsed.ayah) ? parsed.ayah : 1
        if (initialMode === 'scroll') {
          setScrollStart({ surah, verse: verseKey, session: nextSessionRef.current++ })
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

  useEffect(() => {
    initializedRef.current = initialized
  }, [initialized])

  useEffect(() => {
    currentPageRef.current = currentPage
  }, [currentPage])

  useEffect(() => {
    currentSurahRef.current = currentSurah
  }, [currentSurah])

  useEffect(() => {
    currentVerseKeyRef.current = highlightVerseKey ?? currentVerseKey
    const parsed = currentVerseKeyRef.current ? verseSurah(currentVerseKeyRef.current) : null
    currentAyahRef.current = parsed && Number.isFinite(parsed.ayah) ? parsed.ayah : 1
  }, [currentVerseKey, highlightVerseKey])

  // Kullanıcı kaynaklı sayfa/ayet değişimlerini cihaz bilgisiyle debounce ederek kaydet.
  // İlk açılışta veya kullanıcı konumu değiştirmeden updatedAt asla yenilenmez.
  useEffect(() => {
    if (
      !initialized ||
      !meta ||
      !progressDirtyRef.current ||
      !userNavigatedRef.current
    ) {
      return
    }
    if (mode === 'mushaf' && pageData?.p !== currentPage) return
    const timer = window.setTimeout(() => {
      if (!progressDirtyRef.current || !userNavigatedRef.current) return
      progressDirtyRef.current = false
      const effectiveVerseKey = currentVerseKeyRef.current
      let surahId = currentSurah ?? surahAtPage(meta, currentPage)?.number ?? 1
      let ayahNumber = 1
      if (effectiveVerseKey) {
        const parsed = verseSurah(effectiveVerseKey)
        if (Number.isFinite(parsed.surah) && Number.isFinite(parsed.ayah)) {
          surahId = parsed.surah
          ayahNumber = parsed.ayah
        }
      }
      const surahName = meta.surahs[surahId - 1]?.name ?? ''
      void saveLastRead({ page: currentPage, surahId, surahName, ayahNumber })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [
    initialized,
    meta,
    mode,
    pageData,
    currentPage,
    currentSurah,
    currentVerseKey,
    highlightVerseKey,
  ])

  // Drive'dan gelen lastRead farklı cihaza ait ve farklı konumdaysa bildirim öner.
  const evaluateRemoteLastRead = useCallback((remote: LastRead | null | undefined) => {
    if (!remote || !initializedRef.current) return
    if (remote.deviceId === deviceIdentityRef.current.deviceId) return
    if (remote.updatedAt <= getDismissedLastReadUpdatedAt()) return
    if (
      remote.page === currentPageRef.current &&
      remote.ayahNumber === currentAyahRef.current
    ) {
      return
    }
    setContinueBanner(remote)
  }, [])

  useEffect(() => {
    return subscribeSyncChanges((source, detail) => {
      if (source === 'remote') evaluateRemoteLastRead(detail?.lastRead)
    })
  }, [evaluateRemoteLastRead])

  // Uygulama açıldığında, hesap bağlandığında ve her 30 saniyede Drive'daki lastRead kaydını kontrol et.
  useEffect(() => {
    if (!initialized || !meta || !cloud.signedIn) return
    void checkRemoteLastRead()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void checkRemoteLastRead()
    }, 30_000)
    return () => window.clearInterval(timer)
  }, [initialized, meta, cloud.signedIn])

  const handleManualSyncNow = useCallback(async () => {
    const ok = await syncNow()
    await checkRemoteLastRead()
    return ok
  }, [])

  const handleContinueReading = useCallback(() => {
    const suggestion = continueBanner
    if (!suggestion) return
    setContinueBanner(null)
    userNavigatedRef.current = true
    progressDirtyRef.current = false
    stopAudio()
    setActionVerse(null)
    setMobileCatalogOpen(false)

    const page = clampPage(suggestion.page)
    const surahId =
      suggestion.surahId >= 1 && suggestion.surahId <= 114
        ? suggestion.surahId
        : (meta ? surahAtPage(meta, page)?.number : undefined) ?? 1
    const ayahNumber = suggestion.ayahNumber >= 1 ? Math.round(suggestion.ayahNumber) : 1
    const verseKey = `${surahId}:${ayahNumber}`
    const surahName = suggestion.surahName || meta?.surahs[surahId - 1]?.name || ''
    void saveLastRead({
      page,
      surahId,
      surahName,
      ayahNumber,
      updatedAt: Math.max(Date.now(), suggestion.updatedAt + 1),
    })

    setMobileView('reader')
    setCurrentPage(page)
    setCurrentSurah(surahId)
    setCurrentVerseKey(verseKey)
    if (mode === 'mushaf') {
      setMushafTarget({ page, verseKey })
      setHighlightVerseKey(verseKey)
    } else {
      setMushafTarget(null)
      setHighlightVerseKey(undefined)
      setScrollStart({ surah: surahId, verse: verseKey, session: nextSessionRef.current++ })
    }
  }, [continueBanner, meta, mode, stopAudio])

  const handleDismissContinue = useCallback(() => {
    if (!continueBanner) return
    dismissLastRead(continueBanner.updatedAt)
    setContinueBanner(null)
  }, [continueBanner])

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
        if (navigator.onLine) {
          if (currentPage > 1) void loadPage(currentPage - 1).catch(() => undefined)
          if (currentPage < PAGE_COUNT) void loadPage(currentPage + 1).catch(() => undefined)
        }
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

  const goToPage = useCallback(
    (page: number) => {
      const target = clampPage(page)
      if (target !== currentPageRef.current) {
        userNavigatedRef.current = true
        progressDirtyRef.current = true
      }
      stopAudio()
      setCurrentPage(target)
      setCurrentVerseKey(undefined)
      setMushafTarget(null)
      setHighlightVerseKey(undefined)
      setActionVerse(null)
      setMobileCatalogOpen(false)
    },
    [stopAudio],
  )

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
      const existing = bookmarks.find(
        (bookmark) => bookmark.verseKey === verse.k && bookmark.line === undefined,
      )
      setBookmarkDraft({
        id: existing?.id,
        page: existing?.page ?? verse.p ?? currentPage,
        surah: existing?.surah ?? verse.s,
        verseKey: verse.k,
        defaultName: existing?.name ?? `${verse.s}:${verse.a} ayeti`,
      })
    },
    [bookmarks, currentPage],
  )

  const handleToggleBookmarkLine = useCallback(
    async (page: number, line: number, text: string) => {
      const existing = bookmarks.find(
        (bookmark) =>
          bookmark.page === page &&
          bookmark.line === line &&
          bookmark.verseKey === undefined,
      )
      if (existing?.id !== undefined) {
        await deleteBookmark(existing.id)
        showToast('Yer imi kaldırıldı')
        return
      }
      await addBookmark({
        name: createLineBookmarkName(text, page, line),
        page,
        line,
      })
      showToast('Yer imi eklendi')
    },
    [bookmarks, addBookmark, deleteBookmark, showToast],
  )

  const handleSaveBookmark = useCallback(
    async (name: string) => {
      const draft = bookmarkDraft
      if (!draft) return
      setBookmarkDraft(null)
      if (draft.id !== undefined) {
        await updateBookmark(draft.id, name)
        showToast('Yer imi güncellendi')
        return
      }
      await addBookmark({
        name,
        page: draft.page,
        surah: draft.surah,
        verseKey: draft.verseKey,
        line: draft.line,
      })
      showToast('Yer imi kaydedildi')
    },
    [bookmarkDraft, addBookmark, updateBookmark, showToast],
  )

  const handleDeleteBookmark = useCallback(
    (id: number) => {
      void deleteBookmark(id)
      showToast('Yer imi silindi')
    },
    [deleteBookmark, showToast],
  )

  const handleRenameBookmark = useCallback(
    (id: number, name: string) => {
      void updateBookmark(id, name)
      showToast('Yer imi güncellendi')
    },
    [updateBookmark, showToast],
  )

  const goToSurah = useCallback(
    (surah: number, verse?: string, page?: number) => {
      const targetPage = page ?? meta?.surahs[surah - 1]?.pageStart ?? currentPageRef.current
      const changed =
        currentSurahRef.current !== surah ||
        (verse !== undefined && verse !== currentVerseKeyRef.current) ||
        targetPage !== currentPageRef.current
      if (changed) {
        userNavigatedRef.current = true
        progressDirtyRef.current = true
      }
      stopAudio()
      setCurrentSurah(surah)
      setCurrentVerseKey(verse)
      if (page) setCurrentPage(page)
      setScrollStart({ surah, verse, session: nextSessionRef.current++ })
      setActionVerse(null)
      setMobileCatalogOpen(false)
    },
    [meta, stopAudio],
  )

  const handleOpenBookmark = useCallback(
    (bookmark: BookmarkRecord) => {
      setMobileCatalogOpen(false)
      if (bookmark.line !== undefined) {
        setNotebookTarget({ page: bookmark.page, line: bookmark.line, nonce: Date.now() })
      }
      if (mode === 'mushaf') {
        setMobileView(bookmark.line !== undefined && !bookmark.verseKey ? 'notebook' : 'reader')
        if (
          bookmark.page !== currentPageRef.current ||
          (bookmark.verseKey !== undefined &&
            bookmark.verseKey !== currentVerseKeyRef.current)
        ) {
          userNavigatedRef.current = true
          progressDirtyRef.current = true
        }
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
      stopAudio()
      if (nextMode === 'scroll' && meta) {
        const surah = currentSurah ?? surahAtPage(meta, currentPage)?.number ?? 1
        setCurrentSurah(surah)
        setScrollStart({ surah, verse: undefined, session: nextSessionRef.current++ })
      }
      setActionVerse(null)
      setMode(nextMode)
      updateSettings({ readingMode: nextMode })
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [mode, meta, currentPage, currentSurah, updateSettings, stopAudio],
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

  const handleGoToVerse = useCallback(
    async (surah: number, ayah: number) => {
      const verseKey = `${surah}:${ayah}`
      if (mode === 'mushaf') {
        try {
          const page = await pageForVerse(verseKey)
          if (!page) {
            showToast('Ayet sayfası bulunamadı')
            return
          }
          if (page !== currentPageRef.current || verseKey !== currentVerseKeyRef.current) {
            userNavigatedRef.current = true
            progressDirtyRef.current = true
          }
          goToPage(page)
          setMushafTarget({ page, verseKey })
          setHighlightVerseKey(verseKey)
        } catch {
          showToast('Ayete gidilemedi')
        }
        return
      }
      const surahInfo = meta?.surahs[surah - 1]
      goToSurah(surah, verseKey, surahInfo?.pageStart)
    },
    [mode, meta, goToPage, goToSurah, showToast],
  )

  const handlePositionChange = useCallback(
    (surah: number, page: number, verseKey: string, userInitiated: boolean) => {
      const changed =
        currentSurahRef.current !== surah ||
        currentPageRef.current !== page ||
        currentVerseKeyRef.current !== verseKey
      if (userInitiated && changed) {
        userNavigatedRef.current = true
        progressDirtyRef.current = true
      }
      currentSurahRef.current = surah
      currentPageRef.current = page
      currentVerseKeyRef.current = verseKey
      const parsed = verseSurah(verseKey)
      currentAyahRef.current = parsed && Number.isFinite(parsed.ayah) ? parsed.ayah : 1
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
        goToPage(currentPage + 1)
      } else {
        if (currentPage <= 1) return
        goToPage(currentPage - 1)
      }
    },
    [mode, currentPage, goToPage],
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
        if (currentPage < PAGE_COUNT) goToPage(currentPage + 1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (currentPage > 1) goToPage(currentPage - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [initialized, mode, currentPage, goToPage])

  // Mobil katalog açıkken arka plan kaydırmayı kilitle.
  useEffect(() => {
    if (!mobileCatalogOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileCatalogOpen])

  // Masaüstü/mobil kırılımını izle: genişlik yetse bile dokunmatik veya kısa ekran mobil sayılır.
  useEffect(() => {
    const widthQuery = window.matchMedia('(min-width: 1024px)')
    const mobileQuery = window.matchMedia(
      '(max-width: 767px), (max-height: 540px), (pointer: coarse)',
    )
    const onWidthChange = (event: MediaQueryListEvent) => {
      setIsWide(event.matches)
      if (event.matches) setMobileCatalogOpen(false)
    }
    const onMobileChange = (event: MediaQueryListEvent) => {
      setIsMobileControls(event.matches)
      if (event.matches) setMobileCatalogOpen(false)
    }
    widthQuery.addEventListener('change', onWidthChange)
    mobileQuery.addEventListener('change', onMobileChange)
    return () => {
      widthQuery.removeEventListener('change', onWidthChange)
      mobileQuery.removeEventListener('change', onMobileChange)
    }
  }, [])

  // Yatay kısa ekran (telefon landscape) algısı.
  useEffect(() => {
    const query = window.matchMedia('(orientation: landscape) and (max-height: 540px)')
    const onChange = (event: MediaQueryListEvent) => {
      setCompactLandscape(event.matches)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // Mobil/tablet yatay modda entegre alt bar oynatıcısını etkinleştir.
  useEffect(() => {
    const query = window.matchMedia(
      '(orientation: landscape) and (max-height: 540px), (orientation: landscape) and (pointer: coarse) and (max-width: 1024px)',
    )
    const onChange = (event: MediaQueryListEvent) => {
      setMobileLandscape(event.matches)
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

  const handleBottomTogglePlay = useCallback(() => {
    if (!isDesktop) setAudioOpen(true)
    audio.togglePlay()
  }, [audio, isDesktop])
  const handleCloseCloud = useCallback(() => setCloudOpen(false), [])
  const handleToggleSettings = useCallback(() => {
    setSettingsOpen((open) => {
      if (!open) {
        setCloudOpen(false)
        setQiblaOpen(false)
        setPrayerOpen(false)
      }
      return !open
    })
  }, [])
  const handleCloseSettings = useCallback(() => setSettingsOpen(false), [])
  const handleOpenCloud = useCallback(() => {
    setSettingsOpen(false)
    setPrayerOpen(false)
    setCloudOpen(true)
  }, [])
  const handleOpenQibla = useCallback(() => {
    setSettingsOpen(false)
    setCloudOpen(false)
    setPrayerOpen(false)
    setMobileCatalogOpen(false)
    setQiblaOpen(true)
  }, [])
  const handleCloseQibla = useCallback(() => setQiblaOpen(false), [])
  const handleOpenPrayerTimes = useCallback(() => {
    setSettingsOpen(false)
    setCloudOpen(false)
    setQiblaOpen(false)
    setMobileCatalogOpen(false)
    setPrayerOpen(true)
  }, [])
  const handleClosePrayerTimes = useCallback(() => setPrayerOpen(false), [])
  const handleOpenQiblaFromPrayer = useCallback(() => {
    setPrayerOpen(false)
    setQiblaOpen(true)
  }, [])
  const handleReciterChange = useCallback(
    (reciterId: string) => {
      updateSettings({ reciterId })
      audio.changeReciter(reciterId)
    },
    [updateSettings, audio],
  )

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
      ? `${currentJuz.number}. Cüz`
      : `${activeSurah?.revelationPlace ?? 'Kur’an'} · ${activeSurah?.versesCount ?? ''} ayet · Akış`

  const audioVerseKey = audio.currentVerseKey ?? audioStartVerseKey
  const audioVerse = audioVerseKey ? findSurahForVerse(meta, audioVerseKey) : undefined
  const audioVerseLabel =
    audioVerse?.info && Number.isFinite(audioVerse.ayah)
      ? `${audio.currentVerseKey ? audioVerse.info.name : 'Hazır'} · ${audioVerse.surah}:${audioVerse.ayah}`
      : undefined
  const audioPanelProps = {
    isOnline: audio.isOnline,
    isPlaying: audio.isPlaying,
    isLoading: audio.isLoading,
    currentVerseLabel: audioVerseLabel,
    currentTime: audio.currentTime,
    duration: audio.duration,
    playbackRate: audio.playbackRate,
    canPrevious: audio.canPrevious,
    canNext: audio.canNext,
    error: audio.error,
    onTogglePlay: audio.togglePlay,
    onPrevious: audio.previous,
    onNext: audio.next,
    onPlaybackRateChange: audio.setPlaybackRate,
  }

  const catalogProps = {
    meta,
    currentPage,
    currentSurah: activeSurahNumber,
    bookmarks,
    onSelectSurah: handleSelectSurah,
    onSelectJuz: handleSelectJuz,
    onSelectPage: (page: number) => void handleSelectPage(page),
    onOpenBookmark: handleOpenBookmark,
    onRenameBookmark: handleRenameBookmark,
    onDeleteBookmark: handleDeleteBookmark,
    onOpenQibla: handleOpenQibla,
    onOpenPrayerTimes: handleOpenPrayerTimes,
  }

  const bookmarkedVerseKeys = new Set(
    bookmarks
      .filter((bookmark) => bookmark.verseKey !== undefined && bookmark.line === undefined)
      .map((bookmark) => bookmark.verseKey as string),
  )
  const bookmarkedNotebookLines = new Set(
    bookmarks
      .filter(
        (bookmark) =>
          bookmark.page === currentPage &&
          bookmark.line !== undefined &&
          bookmark.verseKey === undefined,
      )
      .map((bookmark) => bookmark.line as number),
  )
  const notebookProps = {
    page: currentPage,
    surahName: activeSurah?.name,
    font: settings.notebookFont,
    target: notebookTarget,
    bookmarkedLines: bookmarkedNotebookLines,
    onToggleBookmarkLine: (page: number, line: number, text: string) =>
      void handleToggleBookmarkLine(page, line, text),
  }

  return (
    <div
      className={`reader-shell min-h-screen reader-shell-bg ${
        compactLandscape ? 'is-landscape-compact' : ''
      } ${isMobileControls ? 'is-mobile-controls' : ''} ${
        mobileLandscape ? 'is-landscape-player' : ''
      }`}
    >
      <ReaderHeader
        mode={mode}
        catalogOpen={isDesktop ? desktopCatalogOpen : mobileCatalogOpen}
        settingsOpen={settingsOpen}
        prayerOpen={prayerOpen}
        cloudSignedIn={cloud.signedIn}
        title={headerTitle}
        subtitle={headerSubtitle}
        meta={meta}
        currentSurah={activeSurahNumber}
        page={currentPage}
        pageCount={meta.pageCount}
        onModeChange={handleModeChange}
        onToggleCatalog={handleToggleCatalog}
        onToggleSettings={handleToggleSettings}
        onOpenPrayerTimes={handleOpenPrayerTimes}
        onJumpToPage={goToPage}
        onGoToVerse={(surah: number, ayah: number) => void handleGoToVerse(surah, ayah)}
      />

      {audioOpen && !isDesktop && !mobileLandscape && (
        <AudioPanel variant="floating" {...audioPanelProps} onClose={stopAudio} />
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
          onSyncNow={handleManualSyncNow}
        />
      )}

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onUpdateSettings={updateSettings}
          onReciterChange={handleReciterChange}
          onToggleFollow={handleToggleFollow}
          cloudConfigured={cloud.configured}
          cloudSignedIn={cloud.signedIn}
          cloudStatus={cloud.status}
          cloudUser={cloud.user}
          cloudLastSyncedAt={cloud.lastSyncedAt}
          onOpenCloud={handleOpenCloud}
          onClose={handleCloseSettings}
        />
      )}

      {qiblaOpen && <QiblaCompass onClose={handleCloseQibla} />}

      {prayerOpen && (
        <PrayerTimesModal
          onClose={handleClosePrayerTimes}
          onOpenQibla={handleOpenQiblaFromPrayer}
        />
      )}

      <div className="flex min-h-[calc(100dvh-var(--reader-header-h))]">
        {isDesktop && (
          <aside
            className={`sticky top-[var(--reader-header-h)] h-[calc(100dvh-var(--reader-header-h))] shrink-0 self-start overflow-hidden border-r border-gold-400/25 bg-cream/75 transition-[width] duration-300 ease-out ${
              desktopCatalogOpen ? 'w-[19.5rem]' : 'w-0 border-r-0'
            }`}
            aria-hidden={!desktopCatalogOpen}
          >
            <div className="h-full w-[19.5rem]">
              <CatalogSidebar {...catalogProps} />
            </div>
          </aside>
        )}

        {mobileCatalogOpen && (
          <div className="mobile-catalog-overlay fixed inset-x-0 bottom-[calc(var(--mobile-bar-h)+env(safe-area-inset-bottom)+1px)] top-[var(--reader-header-h)] z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
              aria-label="Kataloğu kapat"
              onClick={closeMobileCatalog}
            />
            <div className="catalog-drawer absolute inset-y-0 left-0 w-[min(21rem,88vw)] overflow-hidden border-r border-gold-400/40 shadow-2xl">
              <CatalogSidebar {...catalogProps} />
            </div>
          </div>
        )}

        <main
          className={`flex min-h-[calc(100dvh-var(--reader-header-h))] min-w-0 flex-1 flex-col ${
            isDesktop
              ? 'lg:pb-0'
              : audioOpen && !mobileLandscape
                ? 'pb-[calc(var(--mobile-bar-h)+env(safe-area-inset-bottom)+4.5rem)]'
                : 'pb-[calc(var(--mobile-bar-h)+0.5rem)]'
          }`}
        >
          <div
            className={`${
              !isDesktop && mobileView === 'notebook' ? 'hidden' : 'flex'
            } min-h-0 flex-1 flex-col`}
          >
            <div
              className="content-pad flex-1 py-4 sm:py-6"
              onTouchStart={handleMushafTouchStart}
              onTouchEnd={handleMushafTouchEnd}
              onTouchCancel={() => {
                touchStartRef.current = null
              }}
            >
              {mode === 'mushaf' && !pageError && !pageLoading && pageData && (
                <MushafEdgeNav
                  page={currentPage}
                  pageCount={meta.pageCount}
                  onNext={() => goToPage(currentPage + 1)}
                  onPrevious={() => goToPage(currentPage - 1)}
                />
              )}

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
                      colorLafzatullah={settings.colorLafzatullah}
                      activeVerseKey={highlightVerseKey}
                      playingVerseKey={audio.currentVerseKey}
                      bookmarkedVerseKeys={bookmarkedVerseKeys}
                      onVerseAction={setActionVerse}
                    />
                  )}
                </div>
              ) : (
                scrollStart && (
                  <ScrollReader
                    key={`${scrollStart.surah}-${scrollStart.verse ?? ''}-${scrollStart.session}`}
                    meta={meta}
                    showMeal={settings.showMeal}
                    colorLafzatullah={settings.colorLafzatullah}
                    startSurah={scrollStart.surah}
                    targetVerse={scrollStart.verse}
                    playingVerseKey={audio.currentVerseKey}
                    bookmarkedVerseKeys={bookmarkedVerseKeys}
                    followVerseKey={followVerseKey}
                    onVerseAction={setActionVerse}
                    onPositionChange={handlePositionChange}
                  />
                )
              )}
            </div>
          </div>

          {!isDesktop && mobileView === 'notebook' && (
            <div className="h-[calc(100dvh-var(--reader-header-h)-var(--mobile-bar-h))] min-h-[20rem]">
              <NotebookPanel {...notebookProps} />
            </div>
          )}
        </main>

        {isDesktop && (
          <aside
            className="sticky top-[var(--reader-header-h)] hidden h-[calc(100dvh-var(--reader-header-h))] shrink-0 self-start border-l border-gold-400/25 bg-cream lg:block"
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
            <NotebookPanel
              {...notebookProps}
              player={<AudioPanel variant="docked" {...audioPanelProps} />}
            />
          </aside>
        )}
      </div>

      <MobileBottomBar
        mode={mode}
        mobileView={mobileView}
        catalogOpen={mobileCatalogOpen}
        page={currentPage}
        pageCount={meta.pageCount}
        integrated={mobileLandscape}
        audioPlaying={audio.isPlaying}
        audioLoading={audio.isLoading}
        audioActive={audioOpen || audio.isPlaying || audio.isLoading}
        audioCurrentTime={audio.currentTime}
        audioDuration={audio.duration}
        audioVerseLabel={audioVerseLabel}
        audioPlaybackRate={audio.playbackRate}
        audioCanPrevious={audio.canPrevious}
        audioCanNext={audio.canNext}
        audioError={audio.error}
        onToggleCatalog={handleToggleCatalog}
        onToggleView={() => setMobileView((view) => (view === 'reader' ? 'notebook' : 'reader'))}
        onTogglePlay={handleBottomTogglePlay}
        onPreviousAudio={audio.previous}
        onNextAudio={audio.next}
        onPlaybackRateChange={audio.setPlaybackRate}
        onStopAudio={stopAudio}
        onPreviousPage={() => goToPage(currentPage - 1)}
        onNextPage={() => goToPage(currentPage + 1)}
      />

      {bookmarkDraft && (
        <BookmarkDialog
          key={`${bookmarkDraft.id ?? 'new'}-${bookmarkDraft.page}-${bookmarkDraft.verseKey ?? ''}-${bookmarkDraft.line ?? ''}-${bookmarkDraft.defaultName}`}
          draft={bookmarkDraft}
          onSave={(name) => void handleSaveBookmark(name)}
          onCancel={() => setBookmarkDraft(null)}
        />
      )}

      {actionVerse && meta && (
        <VerseActionSheet
          key={actionVerse.k}
          verse={actionVerse}
          surahName={meta.surahs[actionVerse.s - 1]?.name ?? `Sure ${actionVerse.s}`}
          bookmarked={bookmarks.some(
            (bookmark) => bookmark.verseKey === actionVerse.k && bookmark.line === undefined,
          )}
          onBookmark={() => handleBookmarkVerse(actionVerse)}
          onClose={() => setActionVerse(null)}
          onCopied={() => showToast('Kopyalandı')}
        />
      )}

      {continueBanner && (
        <ContinueReadingBanner
          suggestion={continueBanner}
          fallbackSurahName={meta.surahs[continueBanner.surahId - 1]?.name}
          onContinue={handleContinueReading}
          onDismiss={handleDismissContinue}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-[calc(var(--mobile-bar-h)+1rem)] left-1/2 z-[95] -translate-x-1/2 rounded-full border border-gold-400/45 bg-emerald-deep px-4 py-2 text-xs font-bold text-cream shadow-xl lg:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
