import {
  Headphones,
  LoaderCircle,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  WifiOff,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { formatAudioTime, RECITERS } from './reciters'

interface AudioPanelProps {
  reciterId: string
  isOnline: boolean
  isPlaying: boolean
  isLoading: boolean
  currentVerseLabel?: string
  currentTime: number
  duration: number
  playbackRate: number
  canPrevious: boolean
  canNext: boolean
  error: string | null
  onClose: () => void
  onTogglePlay: () => void
  onPrevious: () => void
  onNext: () => void
  onPlaybackRateChange: (rate: number) => void
  onSeek: (time: number) => void
}

export function AudioPanel({
  reciterId,
  isOnline,
  isPlaying,
  isLoading,
  currentVerseLabel,
  currentTime,
  duration,
  playbackRate,
  canPrevious,
  canNext,
  error,
  onClose,
  onTogglePlay,
  onPrevious,
  onNext,
  onPlaybackRateChange,
  onSeek,
}: AudioPanelProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const playLabel = isLoading ? 'Yükleniyor' : isPlaying ? 'Duraklat' : 'Oynat'
  const sliderMax = duration > 0 ? duration : 0
  const reciterName = RECITERS.find((item) => item.id === reciterId)?.name ?? ''

  return (
    <section
      aria-label="Kur’an tilaveti oynatıcısı"
      className="audio-strip fixed bottom-[calc(var(--mobile-bar-h)+env(safe-area-inset-bottom)+0.65rem)] left-2.5 right-2.5 z-[65] rounded-2xl border border-gold-400/35 bg-cream/97 shadow-[0_20px_46px_-22px_rgba(19,32,27,0.55)] backdrop-blur-xl lg:bottom-5 lg:left-auto lg:right-5 lg:w-[29rem]"
    >
      <div className="flex items-center gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-3">
        <span
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-deep text-cream sm:inline-flex"
          aria-hidden="true"
        >
          <Headphones className="h-3.5 w-3.5" />
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canPrevious}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Önceki ayet"
            title="Önceki ayet"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-sm transition hover:bg-emerald-mid active:scale-95"
            aria-label={playLabel}
            title={playLabel}
          >
            {isLoading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Sonraki ayet"
            title="Sonraki ayet"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-xs font-bold text-emerald-deep">
            {currentVerseLabel ??
              (isPlaying || isLoading ? 'Ayet hazırlanıyor…' : 'Bulunduğunuz yerden başlar')}
          </p>
          <p className="truncate text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-gold-600">
            {reciterName || 'Tilavet'}
            {!isOnline && ' · Çevrimdışı'}
          </p>
        </div>

        {!isOnline && (
          <span
            role="status"
            className="hidden items-center gap-1 rounded-full border border-amber-500/35 bg-amber-50 px-2 py-1 text-[0.62rem] font-bold text-amber-900 md:inline-flex"
            title="Seslendirme için internet bağlantısı gerekir."
          >
            <WifiOff className="h-3 w-3" aria-hidden="true" />
            İnternet gerekli
          </span>
        )}

        {error && isOnline && (
          <span
            role="alert"
            className="hidden max-w-[14rem] truncate rounded-full border border-red-500/30 bg-red-50 px-2 py-1 text-[0.62rem] font-bold text-red-800 lg:block"
            title={error}
          >
            {error}
          </span>
        )}

        <div className="hidden min-w-0 flex-1 items-center gap-2 sm:flex">
          <span className="text-[0.62rem] font-bold tabular-nums text-ink-500">
            {formatAudioTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={sliderMax}
            step={0.1}
            value={Math.min(currentTime, sliderMax)}
            disabled={sliderMax <= 0}
            onChange={(event) => onSeek(Number(event.target.value))}
            aria-label="Ayet ilerlemesi"
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-emerald-deep disabled:cursor-not-allowed disabled:opacity-50"
          />
          <span className="text-[0.62rem] font-bold tabular-nums text-ink-500">
            {formatAudioTime(duration)}
          </span>
        </div>

        <label className="inline-flex shrink-0 items-center gap-1 text-[0.62rem] font-bold text-ink-500">
          <span className="hidden md:inline">Hız</span>
          <select
            value={playbackRate}
            onChange={(event) => onPlaybackRateChange(Number(event.target.value))}
            aria-label="Oynatma hızı"
            className="rounded-lg border border-gold-400/30 bg-parchment-50 px-1.5 py-1 text-[0.66rem] font-bold text-emerald-deep outline-none focus:border-emerald-mid"
          >
            {[0.75, 1, 1.25, 1.5].map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
          aria-label="Oynatıcıyı kapat"
          title="Kapat (Esc)"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
