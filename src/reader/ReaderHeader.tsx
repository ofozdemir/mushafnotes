import {
  BookOpen,
  Cloud,
  CloudOff,
  Home,
  Languages,
  LoaderCircle,
  Menu,
  PanelLeft,
  ScrollText,
  Volume2,
} from 'lucide-react'
import type { CloudStatus } from '../cloud/syncEngine'
import type { ReadingMode } from '../hooks/useReaderSettings'

interface ReaderHeaderProps {
  mode: ReadingMode
  showMeal: boolean
  catalogOpen: boolean
  audioOpen: boolean
  audioPlaying: boolean
  cloudOpen: boolean
  cloudConfigured: boolean
  cloudSignedIn: boolean
  cloudStatus: CloudStatus
  title: string
  subtitle: string
  onModeChange: (mode: ReadingMode) => void
  onToggleMeal: () => void
  onToggleCatalog: () => void
  onToggleAudio: () => void
  onToggleCloud: () => void
}

export function ReaderHeader({
  mode,
  showMeal,
  catalogOpen,
  audioOpen,
  audioPlaying,
  cloudOpen,
  cloudConfigured,
  cloudSignedIn,
  cloudStatus,
  title,
  subtitle,
  onModeChange,
  onToggleMeal,
  onToggleCatalog,
  onToggleAudio,
  onToggleCloud,
}: ReaderHeaderProps) {
  const cloudBusy = cloudStatus === 'connecting' || cloudStatus === 'syncing'
  return (
    <header className="sticky top-0 z-40 border-b border-gold-400/25 bg-parchment-50/90 backdrop-blur-xl">
      <div className="flex h-[3.9rem] items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleCatalog}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-700 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label={catalogOpen ? 'Kataloğu daralt' : 'Kataloğu aç'}
            aria-expanded={catalogOpen}
          >
            {catalogOpen ? (
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="/"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-700 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Ana sayfaya dön"
            title="Ana sayfa"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </a>

          <img
            src="/favicon.svg"
            alt=""
            width={34}
            height={34}
            className="hidden h-[2.1rem] w-[2.1rem] rounded-lg shadow-sm sm:block"
          />

          <div className="min-w-0 leading-tight">
            <h1 className="font-display truncate text-[1.02rem] font-bold tracking-tight text-ink-950">
              {title}
            </h1>
            <p className="truncate text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            className="flex rounded-full border border-gold-400/35 bg-cream/80 p-1"
            role="group"
            aria-label="Okuma modu"
          >
            <button
              type="button"
              onClick={() => onModeChange('mushaf')}
              aria-pressed={mode === 'mushaf'}
              aria-label="Mushaf modu"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.7rem] font-bold transition sm:px-3 ${
                mode === 'mushaf'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Mushaf (sayfa sayfa) modu"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Mushaf</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('scroll')}
              aria-pressed={mode === 'scroll'}
              aria-label="Kesintisiz akış modu"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.7rem] font-bold transition sm:px-3 ${
                mode === 'scroll'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Kesintisiz akış modu"
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Akış</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-expanded={audioOpen}
            aria-label={audioOpen ? 'Seslendirme oynatıcısını kapat' : 'Seslendirme oynatıcısını aç'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.7rem] font-bold transition sm:px-3 ${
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
            onClick={onToggleCloud}
            aria-expanded={cloudOpen}
            aria-label={cloudOpen ? 'Bulut yedek panelini kapat' : 'Google Drive yedek panelini aç'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.7rem] font-bold transition sm:px-3 ${
              cloudOpen || cloudSignedIn
                ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
                : 'border-emerald-deep/12 bg-cream/80 text-ink-500 hover:text-emerald-deep'
            }`}
            title={
              !cloudConfigured
                ? 'Google Drive yedeği (yapılandırılmamış)'
                : cloudSignedIn
                  ? 'Google Drive yedeği bağlı'
                  : 'Google Drive ile yedekle'
            }
          >
            {cloudBusy ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : cloudConfigured && cloudSignedIn ? (
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden xl:inline">Yedek</span>
          </button>

          <button
            type="button"
            onClick={onToggleMeal}
            aria-pressed={showMeal}
            aria-label={showMeal ? 'Türkçe meali gizle' : 'Türkçe meali göster'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.7rem] font-bold transition sm:px-3 ${
              showMeal
                ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
                : 'border-emerald-deep/12 bg-cream/80 text-ink-500 hover:text-emerald-deep'
            }`}
            title={showMeal ? 'Türkçe meali gizle' : 'Türkçe meali göster'}
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Meal</span>
          </button>
        </div>
      </div>
    </header>
  )
}
