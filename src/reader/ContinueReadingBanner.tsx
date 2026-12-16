import { BookOpen, ArrowRight } from 'lucide-react'
import { formatLastReadLocation, type LastRead } from '../lib/lastRead'

interface ContinueReadingBannerProps {
  suggestion: LastRead
  fallbackSurahName?: string
  onContinue: () => void
  onDismiss: () => void
}

export function ContinueReadingBanner({
  suggestion,
  fallbackSurahName,
  onContinue,
  onDismiss,
}: ContinueReadingBannerProps) {
  const location = formatLastReadLocation(suggestion, fallbackSurahName)

  return (
    <div className="continue-reading-wrap fixed inset-x-0 top-[calc(var(--reader-header-h)+0.65rem)] z-[85] flex justify-center px-2.5 sm:px-4">
      <div
        role="status"
        aria-live="polite"
        className="continue-reading-banner flex w-full max-w-[32rem] items-center gap-2.5 rounded-2xl border border-gold-400/45 bg-cream/97 px-3 py-2.5 shadow-[0_22px_55px_-24px_rgba(19,32,27,0.5)] backdrop-blur-xl sm:gap-3 sm:px-4"
      >
        <span
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-sm"
          aria-hidden="true"
        >
          <BookOpen className="h-4 w-4" />
        </span>

        <p className="min-w-0 flex-1 text-[0.74rem] font-semibold leading-5 text-ink-900 sm:text-[0.8rem]">
          Diğer cihazda kaldığınız yer: {location}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-deep px-3 py-1.5 text-[0.7rem] font-bold text-cream shadow-sm transition hover:bg-emerald-mid sm:px-3.5 sm:text-[0.74rem]"
        >
          Devam Et
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Bildirimi kapat"
          title="Kapat"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-parchment-50/80 text-base leading-none text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
        >
          ×
        </button>
      </div>
    </div>
  )
}
