import {
  BookOpen,
  Menu,
  PanelLeft,
  ScrollText,
  Settings,
  Volume2,
} from 'lucide-react'
import type { ReadingMode } from '../hooks/useReaderSettings'
import type { QuranMeta } from '../lib/quran'
import { HeaderQuickJump } from './HeaderQuickJump'
import { PageJumpBadge } from './PageJumpBadge'

interface ReaderHeaderProps {
  mode: ReadingMode
  catalogOpen: boolean
  audioOpen: boolean
  audioPlaying: boolean
  settingsOpen: boolean
  cloudSignedIn: boolean
  title: string
  subtitle: string
  meta: QuranMeta
  currentSurah?: number
  page: number
  pageCount: number
  onModeChange: (mode: ReadingMode) => void
  onToggleCatalog: () => void
  onToggleAudio: () => void
  onToggleSettings: () => void
  onJumpToPage: (page: number) => void
  onGoToVerse: (surah: number, ayah: number) => void
}

export function ReaderHeader({
  mode,
  catalogOpen,
  audioOpen,
  audioPlaying,
  settingsOpen,
  cloudSignedIn,
  title,
  subtitle,
  meta,
  currentSurah,
  page,
  pageCount,
  onModeChange,
  onToggleCatalog,
  onToggleAudio,
  onToggleSettings,
  onJumpToPage,
  onGoToVerse,
}: ReaderHeaderProps) {
  return (
    <header className="reader-header sticky top-0 z-[60] border-b border-gold-400/25 bg-parchment-50/90 backdrop-blur-xl">
      <div className="reader-header-inner flex h-[var(--reader-header-h)] items-center justify-between gap-1.5 px-2 sm:gap-2 sm:px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleCatalog}
            className="reader-icon-btn hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-700 transition hover:border-gold-400 hover:text-emerald-deep md:inline-flex"
            aria-label={catalogOpen ? 'Kataloğu kapat' : 'Kataloğu aç'}
            aria-expanded={catalogOpen}
            title={catalogOpen ? 'Kataloğu kapat' : 'Kataloğu aç'}
          >
            {catalogOpen ? (
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <img
            src="/favicon.svg"
            alt=""
            width={32}
            height={32}
            className="reader-logo hidden h-8 w-8 shrink-0 rounded-lg shadow-sm sm:block"
          />

          <div className="min-w-0 flex-1 leading-tight">
            <h1
              title={title}
              className="truncate font-display text-[0.84rem] font-bold leading-tight tracking-tight text-ink-950 sm:text-[1.02rem]"
            >
              {title}
            </h1>
            <p className="reader-header-subtitle mt-0.5 truncate text-[0.58rem] font-extrabold uppercase tracking-[0.12em] text-ink-500 sm:text-[0.6rem]">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="quick-jump-wrap hidden justify-center lg:flex">
          <HeaderQuickJump meta={meta} currentSurah={currentSurah} onGoToVerse={onGoToVerse} />
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:justify-self-end">
          <div
            className="flex shrink-0 rounded-full border border-gold-400/35 bg-cream/80 p-0.5 sm:p-1"
            role="group"
            aria-label="Okuma modu"
          >
            <button
              type="button"
              onClick={() => onModeChange('mushaf')}
              aria-pressed={mode === 'mushaf'}
              aria-label="Mushaf modu"
              className={`inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[0.7rem] font-bold transition sm:px-3 sm:py-1.5 ${
                mode === 'mushaf'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Mushaf (sayfa sayfa) modu"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Mushaf</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('scroll')}
              aria-pressed={mode === 'scroll'}
              aria-label="Kesintisiz akış modu"
              className={`inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[0.7rem] font-bold transition sm:px-3 sm:py-1.5 ${
                mode === 'scroll'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Kesintisiz akış modu"
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Akış</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-expanded={audioOpen}
            aria-label={audioOpen ? 'Seslendirme oynatıcısını kapat' : 'Seslendirme oynatıcısını aç'}
            className={`reader-icon-btn hidden h-9 items-center gap-1.5 rounded-full border px-2 text-[0.7rem] font-bold transition sm:px-2.5 md:inline-flex ${
              audioOpen || audioPlaying
                ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
                : 'border-emerald-deep/12 bg-cream/80 text-ink-500 hover:text-emerald-deep'
            }`}
            title="Kur’an tilaveti (seslendirme)"
          >
            <span className="relative inline-flex">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              {audioPlaying && (
                <span
                  className="absolute -right-1 -top-1 h-1.5 w-1.5 animate-pulse rounded-full bg-gold-500"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="hidden md:inline">Dinle</span>
          </button>

          <button
            type="button"
            onClick={onToggleSettings}
            aria-expanded={settingsOpen}
            aria-label={settingsOpen ? 'Ayarları kapat' : 'Ayarları aç'}
            className={`reader-icon-btn relative inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              settingsOpen
                ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
                : 'border-emerald-deep/12 bg-cream/80 text-ink-500 hover:border-gold-400 hover:text-emerald-deep'
            }`}
            title="Ayarlar"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            {cloudSignedIn && (
              <span
                className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-mid ring-2 ring-cream"
                aria-hidden="true"
              />
            )}
          </button>

          {mode === 'mushaf' && (
            <PageJumpBadge page={page} pageCount={pageCount} onJump={onJumpToPage} />
          )}
        </div>
      </div>
    </header>
  )
}
