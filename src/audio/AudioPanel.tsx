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
  followEnabled: boolean
  canPrevious: boolean
  canNext: boolean
  error: string | null
  onClose: () => void
  onTogglePlay: () => void
  onPrevious: () => void
  onNext: () => void
  onReciterChange: (reciterId: string) => void
  onPlaybackRateChange: (rate: number) => void
  onToggleFollow: () => void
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
  followEnabled,
  canPrevious,
  canNext,
  error,
  onClose,
  onTogglePlay,
  onPrevious,
  onNext,
  onReciterChange,
  onPlaybackRateChange,
  onToggleFollow,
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

  return (
    <section
      aria-label="Kur’an tilaveti oynatıcısı"
      className="fixed right-2.5 top-[4.35rem] z-[60] w-[calc(100vw-1.25rem)] max-w-[22rem] overflow-hidden rounded-2xl border border-gold-400/45 bg-cream/97 shadow-[0_24px_60px_-24px_rgba(19,32,27,0.55)] backdrop-blur-xl sm:right-4 sm:w-[22rem]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-sm">
            <Headphones className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold text-ink-950">Tilavet</p>
            <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
              EveryAyah · Ayet takibi
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
          aria-label="Oynatıcıyı kapat"
          title="Kapat (Esc)"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3 px-4 py-3.5">
        {!isOnline && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-amber-900"
          >
            <WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Çevrimdışısınız. Seslendirme için internet bağlantısı gerekir.</span>
          </div>
        )}

        {error && isOnline && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-red-800"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="reciter-select"
            className="mb-1 block text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-500"
          >
            Hafız
          </label>
          <select
            id="reciter-select"
            value={reciterId}
            onChange={(event) => onReciterChange(event.target.value)}
            className="w-full rounded-xl border border-gold-400/35 bg-parchment-50 px-3 py-2 text-xs font-bold text-ink-900 outline-none transition focus:border-emerald-mid focus:ring-2 focus:ring-emerald-soft"
          >
            {RECITERS.map((reciter) => (
              <option key={reciter.id} value={reciter.id}>
                {reciter.name} — {reciter.style}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-gold-400/30 bg-parchment-50/80 px-3 py-2.5">
          <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
            Okunan ayet
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-emerald-deep">
            {currentVerseLabel ??
              (isPlaying || isLoading ? 'Ayet hazırlanıyor…' : 'Bulunduğunuz yerden başlar')}
          </p>
        </div>

        <div>
          <input
            type="range"
            min={0}
            max={sliderMax}
            step={0.1}
            value={Math.min(currentTime, sliderMax)}
            disabled={sliderMax <= 0}
            onChange={(event) => onSeek(Number(event.target.value))}
            aria-label="Ayet ilerlemesi"
            className="h-1.5 w-full cursor-pointer accent-emerald-deep disabled:cursor-not-allowed disabled:opacity-50"
          />
          <div className="mt-1 flex justify-between text-[0.62rem] font-bold tabular-nums text-ink-500">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canPrevious}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Önceki ayet"
            title="Önceki ayet"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-md transition hover:bg-emerald-mid active:scale-95"
            aria-label={playLabel}
            title={playLabel}
          >
            {isLoading ? (
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5 translate-x-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/35 bg-parchment-50 text-emerald-deep transition hover:border-gold-500 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Sonraki ayet"
            title="Sonraki ayet"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gold-400/20 pt-3">
          <button
            type="button"
            onClick={onToggleFollow}
            aria-pressed={followEnabled}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.66rem] font-bold transition ${
              followEnabled
                ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
                : 'border-gold-400/30 bg-parchment-50 text-ink-500 hover:text-emerald-deep'
            }`}
            title="Okunan ayeti sayfada ve akışta otomatik takip et"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                followEnabled ? 'bg-emerald-mid' : 'bg-ink-500/40'
              }`}
              aria-hidden="true"
            />
            Takip {followEnabled ? 'açık' : 'kapalı'}
          </button>

          <label className="inline-flex items-center gap-1.5 text-[0.66rem] font-bold text-ink-500">
            Hız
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
        </div>
      </div>
    </section>
  )
}
