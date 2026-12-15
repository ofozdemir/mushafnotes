import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Menu,
  NotebookPen,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react'
import type { ReadingMode } from '../hooks/useReaderSettings'

interface MobileBottomBarProps {
  mode: ReadingMode
  mobileView: 'reader' | 'notebook'
  catalogOpen: boolean
  page: number
  pageCount: number
  integrated?: boolean
  audioPlaying: boolean
  audioLoading: boolean
  audioActive?: boolean
  audioCurrentTime: number
  audioDuration: number
  audioVerseLabel?: string
  audioPlaybackRate: number
  audioCanPrevious: boolean
  audioCanNext: boolean
  audioError?: string | null
  onToggleCatalog: () => void
  onToggleView: () => void
  onTogglePlay: () => void
  onPreviousAudio: () => void
  onNextAudio: () => void
  onPlaybackRateChange: (rate: number) => void
  onStopAudio: () => void
  onPreviousPage: () => void
  onNextPage: () => void
}

const RATE_LABELS: Record<number, string> = {
  0.75: '0.75×',
  1: '1×',
  1.25: '1.25×',
  1.5: '1.5×',
}

export function MobileBottomBar({
  mode,
  mobileView,
  catalogOpen,
  page,
  pageCount,
  integrated = false,
  audioPlaying,
  audioLoading,
  audioActive = false,
  audioCurrentTime,
  audioDuration,
  audioVerseLabel,
  audioPlaybackRate,
  audioCanPrevious,
  audioCanNext,
  audioError,
  onToggleCatalog,
  onToggleView,
  onTogglePlay,
  onPreviousAudio,
  onNextAudio,
  onPlaybackRateChange,
  onStopAudio,
  onPreviousPage,
  onNextPage,
}: MobileBottomBarProps) {
  const pageControlsEnabled = mode === 'mushaf'
  const playLabel = audioLoading ? 'Yükleniyor' : audioPlaying ? 'Duraklat' : 'Oynat'
  const progress =
    audioDuration > 0 ? Math.min(1, Math.max(0, audioCurrentTime / audioDuration)) : 0
  const ringRadius = 21
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - progress)
  const itemClass =
    'mobile-bar-item flex h-full min-w-0 flex-col items-center justify-center gap-0.5 text-[0.58rem] font-bold transition disabled:opacity-35'
  const showRing = audioPlaying || integrated
  const ringSizeClass = integrated ? 'h-[2.125rem] w-[2.125rem]' : 'h-12 w-12'
  const buttonSizeClass = integrated ? 'h-[1.625rem] w-[1.625rem]' : 'h-10 w-10'
  const iconSizeClass = integrated ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5'
  const verseLabel =
    audioVerseLabel ?? (audioPlaying || audioLoading ? 'Ayet hazırlanıyor…' : 'Hazır')

  const playControl = (
    <span
      className={`mobile-play-control relative mx-auto inline-flex shrink-0 items-center justify-center ${ringSizeClass}`}
    >
      {showRing && (
        <svg
          className="mobile-play-ring pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-gold-400/35"
          />
          <circle
            cx="24"
            cy="24"
            r={ringRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            className="text-emerald-mid transition-[stroke-dashoffset] duration-200 ease-linear"
          />
        </svg>
      )}
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={playLabel}
        title={playLabel}
        className={`mobile-play-button relative inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-md transition active:scale-95 ${buttonSizeClass}`}
      >
        {audioLoading ? (
          <LoaderCircle className={`${iconSizeClass} animate-spin`} aria-hidden="true" />
        ) : audioPlaying ? (
          <Pause className={`mobile-play-icon ${iconSizeClass}`} aria-hidden="true" />
        ) : (
          <Play className={`mobile-play-icon ${iconSizeClass} translate-x-0.5`} aria-hidden="true" />
        )}
      </button>
    </span>
  )

  const viewLabel = mobileView === 'reader' ? 'Defter' : 'Mushaf'

  if (integrated) {
    return (
      <nav
        aria-label="Mobil okuma kontrolleri"
        className="mobile-bottom-bar is-integrated fixed inset-x-0 bottom-0 z-40 border-t border-gold-400/35 bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-22px_rgba(19,32,27,0.5)] backdrop-blur-xl lg:hidden"
      >
        <div className="mobile-bottom-bar-inner mobile-bottom-bar-integrated mx-auto flex h-[var(--mobile-bar-h)] w-full max-w-none items-center justify-between gap-1.5 px-2 sm:gap-2 sm:px-3">
          <div className="mobile-integrated-group flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleCatalog}
              aria-expanded={catalogOpen}
              aria-label={catalogOpen ? 'Kataloğu kapat' : 'Kataloğu aç'}
              className="mobile-integrated-side inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-gold-400/30 bg-parchment-50 px-2 text-[0.66rem] font-extrabold text-ink-700 transition hover:border-gold-500"
            >
              {catalogOpen ? (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Menu className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="whitespace-nowrap">Katalog</span>
            </button>

            <button
              type="button"
              onClick={onNextPage}
              disabled={!pageControlsEnabled || page >= pageCount}
              aria-label="Sonraki sayfa"
              title="Sonraki sayfa"
              className="mobile-integrated-nav inline-flex h-8 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 text-[0.66rem] font-extrabold text-emerald-deep transition hover:bg-emerald-soft/60 disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sonraki</span>
            </button>
          </div>

          <div className="mobile-integrated-middle flex min-w-0 items-center gap-2 rounded-full border border-gold-400/30 bg-parchment-50 px-3 py-1 shadow-sm">
            <button
              type="button"
              onClick={onPreviousAudio}
              disabled={!audioCanPrevious}
              aria-label="Önceki ayet"
              title="Önceki ayet"
              className="mobile-integrated-icon inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-deep transition hover:bg-emerald-soft/60 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {playControl}

            <button
              type="button"
              onClick={onNextAudio}
              disabled={!audioCanNext}
              aria-label="Sonraki ayet"
              title="Sonraki ayet"
              className="mobile-integrated-icon inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-deep transition hover:bg-emerald-soft/60 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <p
              className="mobile-integrated-label min-w-0 max-w-[9.5rem] truncate text-[0.68rem] font-extrabold text-emerald-deep"
              title={audioError ?? verseLabel}
            >
              {verseLabel}
            </p>

            <label className="inline-flex shrink-0 items-center">
              <span className="sr-only">Oynatma hızı</span>
              <select
                value={audioPlaybackRate}
                onChange={(event) => onPlaybackRateChange(Number(event.target.value))}
                aria-label="Oynatma hızı"
                className="h-7 rounded-lg border border-gold-400/30 bg-cream/70 px-1 text-[0.64rem] font-bold text-emerald-deep outline-none focus:border-emerald-mid"
              >
                {[0.75, 1, 1.25, 1.5].map((rate) => (
                  <option key={rate} value={rate}>
                    {RATE_LABELS[rate] ?? `${rate}×`}
                  </option>
                ))}
              </select>
            </label>

            {audioActive && (
              <button
                type="button"
                onClick={onStopAudio}
                className="mobile-integrated-icon inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-700 transition hover:bg-red-50 hover:text-red-600 active:scale-95"
                aria-label="Durdur ve kapat"
                title="Durdur ve kapat"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mobile-integrated-group flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onPreviousPage}
              disabled={!pageControlsEnabled || page <= 1}
              aria-label="Önceki sayfa"
              title="Önceki sayfa"
              className="mobile-integrated-nav inline-flex h-8 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 text-[0.66rem] font-extrabold text-emerald-deep transition hover:bg-emerald-soft/60 disabled:opacity-35"
            >
              <span>Önceki</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleView}
              aria-label={mobileView === 'reader' ? 'Defter görünümüne geç' : 'Mushaf görünümüne geç'}
              className={`mobile-integrated-side inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-gold-400/30 bg-parchment-50 px-2 text-[0.66rem] font-extrabold transition hover:border-gold-500 ${
                mobileView === 'notebook' ? 'text-emerald-deep' : 'text-ink-700'
              }`}
            >
              {mobileView === 'reader' ? (
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="whitespace-nowrap">{viewLabel}</span>
            </button>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav
      aria-label="Mobil okuma kontrolleri"
      className="mobile-bottom-bar fixed inset-x-0 bottom-0 z-40 border-t border-gold-400/35 bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-22px_rgba(19,32,27,0.5)] backdrop-blur-xl lg:hidden"
    >
      <div
        className="mobile-bottom-bar-inner mx-auto grid h-[var(--mobile-bar-h)] max-w-lg grid-cols-5 items-center px-1.5"
      >
        <button
          type="button"
          onClick={onToggleCatalog}
          aria-expanded={catalogOpen}
          aria-label={catalogOpen ? 'Kataloğu kapat' : 'Kataloğu aç'}
          className={`${itemClass} text-ink-700`}
        >
          {catalogOpen ? (
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          ) : (
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          )}
          <span className="mobile-bar-label">Katalog</span>
        </button>

        <button
          type="button"
          onClick={onNextPage}
          disabled={!pageControlsEnabled || page >= pageCount}
          aria-label="Sonraki sayfa"
          title="Sonraki sayfa"
          className={`${itemClass} text-emerald-deep`}
        >
          <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="mobile-bar-label">Sonraki</span>
        </button>

        {playControl}

        <button
          type="button"
          onClick={onPreviousPage}
          disabled={!pageControlsEnabled || page <= 1}
          aria-label="Önceki sayfa"
          title="Önceki sayfa"
          className={`${itemClass} text-emerald-deep`}
        >
          <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="mobile-bar-label">Önceki</span>
        </button>

        <button
          type="button"
          onClick={onToggleView}
          aria-label={mobileView === 'reader' ? 'Defter görünümüne geç' : 'Mushaf görünümüne geç'}
          className={`${itemClass} ${
            mobileView === 'notebook' ? 'text-emerald-deep' : 'text-ink-700'
          }`}
        >
          {mobileView === 'reader' ? (
            <NotebookPen className="h-4.5 w-4.5" aria-hidden="true" />
          ) : (
            <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
          )}
          <span className="mobile-bar-label">{viewLabel}</span>
        </button>
      </div>
    </nav>
  )
}
