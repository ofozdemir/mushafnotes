import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

interface PageJumpBadgeProps {
  page: number
  pageCount: number
  onJump: (page: number) => void
}

export function PageJumpBadge({ page, pageCount, onJump }: PageJumpBadgeProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(String(page))
  const rootRef = useRef<HTMLDivElement>(null)
  const inputId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = Number(value)
    if (Number.isFinite(parsed) && value.trim() !== '') {
      onJump(Math.min(pageCount, Math.max(1, Math.round(parsed))))
    }
    setOpen(false)
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setValue(String(page))
          setOpen((current) => !current)
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Sayfa ${page} / ${pageCount}. Sayfaya atlamak için tıklayın`}
        title="Sayfa numarasına git"
        className={`reader-icon-btn reader-page-badge inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-2 text-[0.62rem] font-extrabold tabular-nums transition sm:px-2.5 sm:text-[0.68rem] ${
          open
            ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
            : 'border-emerald-deep/12 bg-cream/80 text-ink-700 hover:border-gold-400 hover:text-emerald-deep'
        }`}
      >
        {page} / {pageCount}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Sayfaya git"
          className="absolute right-0 top-[calc(100%+0.55rem)] z-[70] w-56 rounded-2xl border border-gold-400/40 bg-cream p-3 shadow-[0_18px_40px_-20px_rgba(19,32,27,0.5)]"
        >
          <form onSubmit={handleSubmit} className="space-y-2">
            <label
              htmlFor={inputId}
              className="block text-[0.62rem] font-extrabold uppercase tracking-[0.13em] text-gold-600"
            >
              Sayfaya git
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={inputId}
                type="number"
                inputMode="numeric"
                min={1}
                max={pageCount}
                value={value}
                autoFocus
                onChange={(event) => setValue(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                aria-label="Sayfa numarası"
                placeholder={`1–${pageCount}`}
                className="h-9 min-w-0 flex-1 rounded-xl border border-gold-400/35 bg-parchment-50 px-2.5 text-sm font-bold tabular-nums text-ink-900 outline-none focus:border-gold-500"
              />
              <button
                type="submit"
                className="h-9 shrink-0 rounded-xl bg-emerald-deep px-3 text-xs font-bold text-cream transition hover:bg-emerald-mid"
              >
                Git
              </button>
            </div>
            <p className="text-[0.66rem] font-medium leading-4 text-ink-500">
              1–{pageCount} arasında bir sayfa numarası yazıp Enter’a basın.
            </p>
          </form>
        </div>
      )}
    </div>
  )
}
