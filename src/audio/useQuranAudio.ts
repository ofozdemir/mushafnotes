import { useCallback, useEffect, useRef, useState } from 'react'
import { verseSurah, type QuranMeta } from '../lib/quran'
import { cacheAudioClip, getCachedAudioClip } from './audioCache'
import {
  adjacentVerseKey,
  DEFAULT_RECITER_ID,
  getReciter,
  isReciterId,
  verseAudioUrl,
} from './reciters'

interface UseQuranAudioOptions {
  meta: QuranMeta | null
  reciterId: string
  startVerseKey?: string
  followEnabled: boolean
  onToggleFollow: () => void
  onNotice?: (message: string) => void
}

function safeOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

const MEDIA_ARTWORK: MediaImage[] = [
  { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
]

function buildMediaMetadata(
  meta: QuranMeta | null,
  verseKey: string | undefined,
  reciterId: string,
): MediaMetadata | null {
  if (!verseKey || typeof MediaMetadata === 'undefined') return null
  const { surah, ayah } = verseSurah(verseKey)
  const surahName = meta?.surahs.find((item) => item.number === surah)?.name ?? `Sure ${surah}`
  const reciter = getReciter(reciterId)
  return new MediaMetadata({
    title: `${surahName} · ${surah}:${ayah}`,
    artist: reciter.name,
    album: "Kur'an Defteri",
    artwork: MEDIA_ARTWORK,
  })
}

interface MediaSessionActions {
  togglePlay: () => void
  previous: () => void
  next: () => void
  stop: () => void
}

export function useQuranAudio({
  meta,
  reciterId,
  startVerseKey,
  followEnabled,
  onToggleFollow,
  onNotice,
}: UseQuranAudioOptions) {
  const [currentVerseKey, setCurrentVerseKey] = useState<string | undefined>(undefined)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRateState] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(safeOnline)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const currentVerseRef = useRef<string | undefined>(undefined)
  const reciterRef = useRef(reciterId)
  const metaRef = useRef(meta)
  const startVerseRef = useRef(startVerseKey)
  const notifyRef = useRef(onNotice)
  const playbackRateRef = useRef(1)
  const onlineRef = useRef(isOnline)
  const isPlayingRef = useRef(false)
  const blobUrlRef = useRef<string | null>(null)
  const requestRef = useRef(0)
  const mediaActionsRef = useRef<MediaSessionActions>({
    togglePlay: () => undefined,
    previous: () => undefined,
    next: () => undefined,
    stop: () => undefined,
  })

  // Kilit ekranı/bildirim merkezindeki hayalet oynatıcıyı tamamen kaldır.
  const clearMediaSession = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
    const session = navigator.mediaSession
    session.playbackState = 'none'
    session.metadata = null
    const actions: MediaSessionAction[] = [
      'play',
      'pause',
      'previoustrack',
      'nexttrack',
      'stop',
    ]
    for (const action of actions) {
      try {
        session.setActionHandler(action, null)
      } catch {
        // Tarayıcı bu aksiyonu desteklemiyorsa sessizce atla.
      }
    }
  }, [])

  const installMediaSessionHandlers = useCallback(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
    const session = navigator.mediaSession
    const setHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null,
    ) => {
      try {
        session.setActionHandler(action, handler)
      } catch {
        // Tarayıcı bu aksiyonu desteklemiyorsa sessizce atla.
      }
    }

    setHandler('play', () => {
      if (!isPlayingRef.current) mediaActionsRef.current.togglePlay()
    })
    setHandler('pause', () => {
      if (isPlayingRef.current) mediaActionsRef.current.togglePlay()
    })
    setHandler('previoustrack', () => {
      mediaActionsRef.current.previous()
    })
    setHandler('nexttrack', () => {
      mediaActionsRef.current.next()
    })
    setHandler('stop', () => {
      mediaActionsRef.current.stop()
    })
  }, [])

  useEffect(() => {
    reciterRef.current = reciterId
    metaRef.current = meta
    startVerseRef.current = startVerseKey
    notifyRef.current = onNotice
    onlineRef.current = isOnline
  }, [reciterId, meta, startVerseKey, onNotice, isOnline])

  const releaseBlobUrl = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
  }, [])

  const assignSource = useCallback(
    (audio: HTMLAudioElement, url: string, isBlob: boolean) => {
      releaseBlobUrl()
      if (isBlob) blobUrlRef.current = url
      audio.src = url
      audio.playbackRate = playbackRateRef.current
    },
    [releaseBlobUrl],
  )

  const resolveSource = useCallback(async (verseKey: string) => {
    const reciter = reciterRef.current
    const cached = await getCachedAudioClip(reciter, verseKey)
    if (cached) {
      return { url: URL.createObjectURL(cached), blob: true }
    }
    if (!onlineRef.current) return null
    const remoteUrl = verseAudioUrl(reciter, verseKey)
    try {
      const response = await fetch(remoteUrl)
      if (response.ok) {
        const blob = await response.blob()
        if (blob.size > 0) {
          await cacheAudioClip(reciter, verseKey, blob)
          return { url: URL.createObjectURL(blob), blob: true }
        }
      }
    } catch {
      // Ağ isteği engellenirse doğrudan ses akışına dönülür.
    }
    return { url: remoteUrl, blob: false }
  }, [])

  const reportFailure = useCallback((failure: unknown) => {
    if (failure instanceof DOMException && failure.name === 'AbortError') return
    const offline = !onlineRef.current
    const notAllowed = failure instanceof DOMException && failure.name === 'NotAllowedError'
    const message = offline
      ? 'Seslendirme için internet bağlantısı gerekiyor.'
      : notAllowed
        ? 'Oynatma tarayıcı tarafından engellendi. Lütfen tekrar deneyin.'
        : 'Tilavet yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'
    isPlayingRef.current = false
    setIsPlaying(false)
    setIsLoading(false)
    setError(message)
    notifyRef.current?.(message)
  }, [])

  const loadVerse = useCallback(
    async (verseKey: string, autoplay: boolean) => {
      const audio = audioRef.current
      if (!audio) return
      const request = ++requestRef.current
      setError(null)
      setIsLoading(autoplay)
      if (autoplay) {
        installMediaSessionHandlers()
        audio.pause()
        isPlayingRef.current = false
        setIsPlaying(false)
        setCurrentTime(0)
        setDuration(0)
      }

      const source = await resolveSource(verseKey)
      if (request !== requestRef.current || audioRef.current !== audio) {
        if (source?.blob) URL.revokeObjectURL(source.url)
        return
      }
      if (!source) {
        if (autoplay) {
          isPlayingRef.current = false
          setIsPlaying(false)
          setIsLoading(false)
          const message = 'Seslendirme için internet bağlantısı gerekiyor.'
          setError(message)
          notifyRef.current?.(message)
        } else {
          setIsLoading(false)
        }
        return
      }

      currentVerseRef.current = verseKey
      setCurrentVerseKey(verseKey)
      assignSource(audio, source.url, source.blob)
      if (!autoplay) {
        setCurrentTime(0)
        setDuration(0)
        setIsLoading(false)
        return
      }
      try {
        await audio.play()
        if (request !== requestRef.current) return
        isPlayingRef.current = true
        setIsPlaying(true)
        setIsLoading(false)
      } catch (failure) {
        if (request !== requestRef.current) return
        reportFailure(failure)
      }
    },
    [assignSource, installMediaSessionHandlers, reportFailure, resolveSource],
  )

  const loadAndPlay = useCallback(
    (verseKey: string) => loadVerse(verseKey, true),
    [loadVerse],
  )

  const handleEnded = useCallback(() => {
    const current = currentVerseRef.current
    if (!current) return
    const next = adjacentVerseKey(metaRef.current, current, 1)
    if (!next) {
      isPlayingRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
      const audio = audioRef.current
      if (audio) audio.currentTime = 0
      setCurrentTime(0)
      notifyRef.current?.('Kur’an tilaveti tamamlandı. Allah kabul etsin.')
      return
    }
    void loadAndPlay(next)
  }, [loadAndPlay])

  useEffect(() => {
    if (typeof Audio === 'undefined') return
    const audio = new Audio()
    audio.preload = 'auto'
    audioRef.current = audio

    const onPlaying = () => {
      isPlayingRef.current = true
      setIsPlaying(true)
      setIsLoading(false)
      setError(null)
    }
    const onPause = () => {
      isPlayingRef.current = false
      setIsPlaying(false)
    }
    const onWaiting = () => setIsLoading(true)
    const onCanPlay = () => setIsLoading(false)
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0)
    const onLoadedMetadata = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onEnded = () => handleEnded()
    const onError = () => {
      if (!currentVerseRef.current || !audio.getAttribute('src')) return
      const message = !onlineRef.current
        ? 'Seslendirme için internet bağlantısı gerekiyor.'
        : 'Tilavet yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'
      isPlayingRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
      setError(message)
      notifyRef.current?.(message)
    }

    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('canplay', onCanPlay)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('canplay', onCanPlay)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
      requestRef.current += 1
      releaseBlobUrl()
      clearMediaSession()
      audioRef.current = null
      isPlayingRef.current = false
    }
  }, [clearMediaSession, handleEnded, releaseBlobUrl])

  useEffect(() => {
    const onOnline = () => {
      onlineRef.current = true
      setIsOnline(true)
      setError((previous) =>
        previous && previous.toLocaleLowerCase('tr').includes('bağlantı') ? null : previous,
      )
    }
    const onOffline = () => {
      onlineRef.current = false
      setIsOnline(false)
      const audio = audioRef.current
      if (audio && !audio.paused) audio.pause()
      isPlayingRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
      const message = 'İnternet bağlantısı kesildi. Seslendirme için bağlantı gerekli.'
      setError(message)
      notifyRef.current?.(message)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlayingRef.current || (!audio.paused && !audio.ended)) {
      audio.pause()
      isPlayingRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
      return
    }

    if (currentVerseRef.current && audio.getAttribute('src')) {
      if (!onlineRef.current && !blobUrlRef.current) {
        void loadAndPlay(currentVerseRef.current)
        return
      }
      setError(null)
      setIsLoading(true)
      void audio
        .play()
        .then(() => {
          isPlayingRef.current = true
          setIsPlaying(true)
          setIsLoading(false)
        })
        .catch((failure: unknown) => reportFailure(failure))
      return
    }

    const start = startVerseRef.current ?? '1:1'
    void loadAndPlay(start)
  }, [loadAndPlay, reportFailure])

  const goToAdjacent = useCallback(
    (direction: 1 | -1) => {
      const base = currentVerseRef.current ?? startVerseRef.current
      if (!base) return
      const target = adjacentVerseKey(metaRef.current, base, direction)
      if (!target) return
      void loadAndPlay(target)
    },
    [loadAndPlay],
  )

  const previous = useCallback(() => goToAdjacent(-1), [goToAdjacent])
  const next = useCallback(() => goToAdjacent(1), [goToAdjacent])

  const changeReciter = useCallback(
    (nextReciterId: string) => {
      reciterRef.current = isReciterId(nextReciterId) ? nextReciterId : DEFAULT_RECITER_ID
      const audio = audioRef.current
      const verseKey = currentVerseRef.current
      if (!audio || !verseKey || !audio.getAttribute('src')) return
      const wasPlaying = isPlayingRef.current || (!audio.paused && !audio.ended)
      void loadVerse(verseKey, wasPlaying)
    },
    [loadVerse],
  )

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio) return
    const limited = Number.isFinite(time) ? Math.max(0, Math.min(time, audio.duration || 0)) : 0
    audio.currentTime = limited
    setCurrentTime(limited)
  }, [])

  const setPlaybackRate = useCallback((rate: number) => {
    playbackRateRef.current = rate
    if (audioRef.current) audioRef.current.playbackRate = rate
    setPlaybackRateState(rate)
  }, [])

  const toggleFollow = useCallback(() => onToggleFollow(), [onToggleFollow])

  const reset = useCallback(() => {
    requestRef.current += 1
    clearMediaSession()
    releaseBlobUrl()
    currentVerseRef.current = undefined
    isPlayingRef.current = false
    setCurrentVerseKey(undefined)
    setIsPlaying(false)
    setIsLoading(false)
    setCurrentTime(0)
    setDuration(0)
    setError(null)
  }, [clearMediaSession, releaseBlobUrl])

  // Media Session: kilit ekranı kontrollerini mevcut player aksiyonlarına bağla.
  useEffect(() => {
    mediaActionsRef.current = { togglePlay, previous, next, stop: reset }
  }, [togglePlay, previous, next, reset])

  useEffect(() => {
    installMediaSessionHandlers()
    return () => {
      clearMediaSession()
    }
  }, [clearMediaSession, installMediaSessionHandlers])

  useEffect(() => {
    const onPageHide = () => {
      const audio = audioRef.current
      if (!audio || audio.paused) clearMediaSession()
    }
    window.addEventListener('pagehide', onPageHide)
    return () => window.removeEventListener('pagehide', onPageHide)
  }, [clearMediaSession])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
    const session = navigator.mediaSession
    const metadata = buildMediaMetadata(meta, currentVerseKey, reciterId)
    session.metadata = metadata
    if (!metadata) session.playbackState = 'none'
  }, [meta, currentVerseKey, reciterId])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
    const session = navigator.mediaSession
    if (!currentVerseKey) {
      session.playbackState = 'none'
      return
    }
    session.playbackState = isPlaying ? 'playing' : 'paused'
  }, [currentVerseKey, isPlaying])

  const effectiveKey = currentVerseKey ?? startVerseKey
  const canPrevious = Boolean(effectiveKey && adjacentVerseKey(meta, effectiveKey, -1))
  const canNext = Boolean(effectiveKey && adjacentVerseKey(meta, effectiveKey, 1))

  return {
    isOnline,
    isPlaying,
    isLoading,
    currentVerseKey,
    currentTime,
    duration,
    playbackRate,
    followEnabled,
    error,
    canPrevious,
    canNext,
    togglePlay,
    previous,
    next,
    changeReciter,
    seek,
    setPlaybackRate,
    toggleFollow,
    reset,
  }
}
