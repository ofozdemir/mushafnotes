import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PageControlsProps {
  page: number
  pageCount: number
  juz: number
  surahName?: string
  onNext: () => void
  onPrevious: () => void
}

export function PageControls({ page, pageCount, juz, surahName, onNext, onPrevious }: PageControlsProps) {
  return (
    <div className="pointer-events-none sticky bottom-0 z-30 mt-8 pb-4">
      <div className="pointer-events-auto mx-auto flex w-full max-w-2xl items-center justify-between gap-2 rounded-2xl border border-gold-400/40 bg-cream/95 px-2.5 py-2 shadow-[0_18px_40px_-22px_rgba(19,32,27,0.45)] backdrop-blur-xl sm:px-4">
        <button
          type="button"
          onClick={onPrevious}
          disabled={page <= 1}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/35 bg-parchment-50 px-3 py-2.5 text-xs font-bold text-emerald-deep transition hover:border-gold-500 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          aria-label="Önceki sayfa"
          title="Önceki sayfa (Sağ ok)"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Önceki</span>
        </button>

        <div className="min-w-0 text-center">
          <p className="font-display text-sm font-bold text-ink-950 sm:text-base">
            {page}. <span className="text-ink-500">/ {pageCount}</span>
          </p>
          <p className="truncate text-[0.62rem] font-bold uppercase tracking-[0.12em] text-gold-600">
            {juz}. Cüz{surahName ? ` · ${surahName}` : ''}
            <span className="ml-2 hidden text-ink-500 lg:inline">· ← sonraki · önceki →</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={page >= pageCount}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-deep px-3 py-2.5 text-xs font-bold text-cream transition hover:bg-emerald-mid disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          aria-label="Sonraki sayfa"
          title="Sonraki sayfa (Sol ok)"
        >
          <span className="hidden sm:inline">Sonraki</span>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
