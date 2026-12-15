import { ChevronLeft, ChevronRight } from 'lucide-react'

interface MushafEdgeNavProps {
  page: number
  pageCount: number
  onNext: () => void
  onPrevious: () => void
}

export function MushafEdgeNav({ page, pageCount, onNext, onPrevious }: MushafEdgeNavProps) {
  const buttonClass =
    'pointer-events-auto absolute top-0 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/45 bg-cream/75 text-emerald-deep opacity-45 shadow-[0_12px_26px_-16px_rgba(19,32,27,0.6)] backdrop-blur-md transition hover:border-gold-500 hover:bg-cream hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-15'

  return (
    <div
      className="mushaf-edge-nav pointer-events-none sticky top-1/2 z-30 hidden h-0 w-full lg:block"
      aria-label="Sayfa gezinme"
    >
      {/* RTL Mushaf yönü: sol ok sonraki sayfa, sağ ok önceki sayfa */}
      <button
        type="button"
        onClick={onNext}
        disabled={page >= pageCount}
        aria-label="Sonraki sayfa"
        title="Sonraki sayfa (Sol ok)"
        className={`${buttonClass} left-0`}
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onPrevious}
        disabled={page <= 1}
        aria-label="Önceki sayfa"
        title="Önceki sayfa (Sağ ok)"
        className={`${buttonClass} right-0`}
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
