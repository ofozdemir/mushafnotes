import { BookOpen, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const navItems = [
  { label: 'Özellikler', href: '#ozellikler' },
  { label: 'Nasıl Çalışır?', href: '#nasil-calisir' },
  { label: 'Hakkında', href: '#hakkinda' },
  { label: 'Gizlilik', href: '/auth.html' },
]

const readerHref = '/oku'

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header
      id="top"
      className="sticky top-0 z-50 border-b border-gold-400/25 bg-parchment-50/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl shadow-[0_10px_22px_-12px_rgba(15,76,58,0.6)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.2rem] font-bold tracking-tight text-ink-950 sm:text-[1.3rem]">
              Kur'an Defteri
            </span>
            <span className="mt-1 text-[0.54rem] font-extrabold uppercase tracking-[0.14em] text-ink-500 sm:text-[0.62rem] sm:tracking-[0.18em]">
              Mushaf &amp; Çalışma Defteri
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Ana menü">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:bg-emerald-soft/70 hover:text-emerald-deep"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={readerHref}
            className="hidden items-center gap-2 rounded-full bg-emerald-deep px-4 py-2.5 text-sm font-bold text-cream shadow-[0_14px_28px_-16px_rgba(15,76,58,0.85)] transition hover:-translate-y-0.5 hover:bg-emerald-mid sm:inline-flex"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Mushaf'ı aç
          </a>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-deep/15 bg-cream/70 text-ink-900 transition hover:border-gold-400 hover:text-emerald-deep lg:hidden"
            aria-expanded={open}
            aria-controls="mobil-menu"
            aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobil-menu"
          className="border-t border-gold-400/20 bg-parchment-50/95 px-5 pb-4 pt-2 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobil menü" className="flex flex-col">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-ink-700 transition-colors hover:bg-emerald-soft hover:text-emerald-deep"
              >
                {item.label}
              </a>
            ))}
            <a
              href={readerHref}
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-deep px-4 py-3 text-sm font-bold text-cream"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Mushaf'ı aç
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
