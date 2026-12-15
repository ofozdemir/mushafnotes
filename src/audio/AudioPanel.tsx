import { useRef, type TouchEvent } from 'react'
import {
  LoaderCircle,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  WifiOff,
  X,
} from 'lucide-react'

interface AudioPanelProps {
  variant?: 'docked' | 'floating'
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
  onTogglePlay: () => void
  onPrevious: () => void
  onNext: () => void
  onPlaybackRateChange: (rate: number) => void
  onClose?: () => void
}

const RING_RADIUS = 19
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const RATE_LABELS: Record<number, string> = {
  0.75: '0.75×',
  1: '1×',
  1.25: '1.25×',
  1.5: '1.5×',
}

export function AudioPanel({
  variant = 'docked',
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
  onTogglePlay,
  onPrevious,
  onNext,
  onPlaybackRateChange,
  onClose,
}: AudioPanelProps) {
  const playLabel = isLoading ? 'Yükleniyor' : isPlaying ? 'Duraklat' : 'Oynat'
  const progress =
    duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0]
    touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (dy > 45 && dy > Math.abs(dx) * 1.2) {
      onClose?.()
    }
  }

  if (variant === 'floating') {
    return (
      <section
        aria-label="Kur’an tilaveti oynatıcısı"
        className="audio-strip fixed bottom-[calc(var(--mobile-bar-h)+env(safe-area-inset-bottom)+0.65rem)] left-2.5 right-2.5 z-[65] rounded-2xl border border-gold-400/35 bg-cream/97 px-2 py-1.5 shadow-[0_20px_46px_-22px_rgba(19,32,27,0.55)] backdrop-blur-xl sm:px-3 lg:hidden"
        style={{ touchAction: 'pan-x' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null
        }}
      >
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canPrevious}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Önceki ayet"
            title="Önceki ayet"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1 text-center leading-tight">
            <p
              className="truncate text-xs font-bold text-emerald-deep"
              title={error ?? undefined}
            >
              {currentVerseLabel ??
                (isPlaying || isLoading ? 'Ayet hazırlanıyor…' : 'Hazır')}
            </p>
            {!isOnline && (
              <p className="mt-0.5 flex items-center justify-center gap-1 truncate text-[0.6rem] font-bold text-amber-700">
                <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                Çevrimdışı
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Sonraki ayet"
            title="Sonraki ayet"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <label className="inline-flex shrink-0 items-center">
            <span className="sr-only">Oynatma hızı</span>
            <select
              value={playbackRate}
              onChange={(event) => onPlaybackRateChange(Number(event.target.value))}
              aria-label="Oynatma hızı"
              className="rounded-lg border border-gold-400/30 bg-parchment-50 px-1.5 py-1 text-[0.66rem] font-bold text-emerald-deep outline-none focus:border-emerald-mid"
            >
              {[0.75, 1, 1.25, 1.5].map((rate) => (
                <option key={rate} value={rate}>
                  {RATE_LABELS[rate] ?? `${rate}×`}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-ink-700 transition hover:border-red-400 hover:text-red-600 active:scale-95"
            aria-label="Durdur ve kapat"
            title="Durdur ve kapat"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label="Kur’an tilaveti oynatıcısı"
      className="audio-dock shrink-0 border-t border-gold-400/25 bg-parchment-50/90 px-3 py-2"
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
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

          <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center">
            <svg
              className="pointer-events-none absolute inset-0 h-11 w-11 -rotate-90"
              viewBox="0 0 44 44"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-gold-400/30"
              />
              <circle
                cx="22"
                cy="22"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                className="text-emerald-mid transition-[stroke-dashoffset] duration-200 ease-linear"
              />
            </svg>
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-sm transition hover:bg-emerald-mid active:scale-95"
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
          </span>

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
          <p
            className="truncate text-xs font-bold text-emerald-deep"
            title={error ?? undefined}
          >
            {currentVerseLabel ??
              (isPlaying || isLoading ? 'Ayet hazırlanıyor…' : 'Hazır')}
          </p>
          {!isOnline && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[0.6rem] font-bold text-amber-700">
              <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
              Çevrimdışı
            </p>
          )}
        </div>

        <label className="inline-flex shrink-0 items-center">
          <span className="sr-only">Oynatma hızı</span>
          <select
            value={playbackRate}
            onChange={(event) => onPlaybackRateChange(Number(event.target.value))}
            aria-label="Oynatma hızı"
            className="rounded-lg border border-gold-400/30 bg-parchment-50 px-1.5 py-1 text-[0.66rem] font-bold text-emerald-deep outline-none focus:border-emerald-mid"
          >
            {[0.75, 1, 1.25, 1.5].map((rate) => (
              <option key={rate} value={rate}>
                {RATE_LABELS[rate] ?? `${rate}×`}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
