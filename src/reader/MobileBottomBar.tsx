import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Menu,
  NotebookPen,
  Pause,
  Play,
  X,
} from 'lucide-react'
import type { ReadingMode } from '../hooks/useReaderSettings'

interface MobileBottomBarProps {
  mode: ReadingMode
  mobileView: 'reader' | 'notebook'
  catalogOpen: boolean
  page: number
  pageCount: number
  audioPlaying: boolean
  audioLoading: boolean
  audioCurrentTime: number
  audioDuration: number
  onToggleCatalog: () => void
  onToggleView: () => void
  onTogglePlay: () => void
  onPreviousPage: () => void
  onNextPage: () => void
}

export function MobileBottomBar({
  mode,
  mobileView,
  catalogOpen,
  page,
  pageCount,
  audioPlaying,
  audioLoading,
  audioCurrentTime,
  audioDuration,
  onToggleCatalog,
  onToggleView,
  onTogglePlay,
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

        <span className="mobile-play-control relative mx-auto inline-flex h-12 w-12 items-center justify-center">
          {audioPlaying && (
            <svg
              className="pointer-events-none absolute inset-0 h-12 w-12 -rotate-90"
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
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-md transition active:scale-95"
          >
            {audioLoading ? (
              <LoaderCircle className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
            ) : audioPlaying ? (
              <Pause className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Play className="h-4.5 w-4.5 translate-x-0.5" aria-hidden="true" />
            )}
          </button>
        </span>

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
          <span className="mobile-bar-label">
            {mobileView === 'reader' ? 'Defter' : 'Mushaf'}
          </span>
        </button>
      </div>
    </nav>
  )
}
