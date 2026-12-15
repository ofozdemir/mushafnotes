import { useCallback, useEffect, useRef, useState } from 'react'
import type { QuranMeta } from '../lib/quran'
import { adjacentVerseKey, DEFAULT_RECITER_ID, isReciterId, verseAudioUrl } from './reciters'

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

  useEffect(() => {
    reciterRef.current = reciterId
    metaRef.current = meta
    startVerseRef.current = startVerseKey
    notifyRef.current = onNotice
    onlineRef.current = isOnline
  }, [reciterId, meta, startVerseKey, onNotice, isOnline])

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

  const loadAndPlay = useCallback(
    async (verseKey: string) => {
      const audio = audioRef.current
      if (!audio) return
      if (!onlineRef.current) {
        const message = 'Seslendirme için internet bağlantısı gerekiyor.'
        setError(message)
        notifyRef.current?.(message)
        return
      }

      currentVerseRef.current = verseKey
      setCurrentVerseKey(verseKey)
      setError(null)
      setIsLoading(true)
      setCurrentTime(0)
      setDuration(0)
      audio.src = verseAudioUrl(reciterRef.current, verseKey)
      audio.playbackRate = playbackRateRef.current
      try {
        await audio.play()
        isPlayingRef.current = true
        setIsPlaying(true)
        setIsLoading(false)
      } catch (failure) {
        reportFailure(failure)
      }
    },
    [reportFailure],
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
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
      isPlayingRef.current = false
    }
  }, [handleEnded])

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
    if (!onlineRef.current) {
      const message = 'Seslendirme için internet bağlantısı gerekiyor.'
      setError(message)
      notifyRef.current?.(message)
      return
    }

    if (isPlayingRef.current || (!audio.paused && !audio.ended)) {
      audio.pause()
      isPlayingRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
      return
    }

    if (currentVerseRef.current && audio.getAttribute('src')) {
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
      if (wasPlaying) {
        void loadAndPlay(verseKey)
        return
      }
      audio.src = verseAudioUrl(reciterRef.current, verseKey)
      audio.playbackRate = playbackRateRef.current
      setCurrentTime(0)
      setDuration(0)
      setError(null)
    },
    [loadAndPlay],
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
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    currentVerseRef.current = undefined
    isPlayingRef.current = false
    setCurrentVerseKey(undefined)
    setIsPlaying(false)
    setIsLoading(false)
    setCurrentTime(0)
    setDuration(0)
    setError(null)
  }, [])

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
