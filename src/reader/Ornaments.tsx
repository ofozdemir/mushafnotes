import { useId } from 'react'
import { basmalaLine, toArabicIndic } from '../lib/arabic'
import type { SurahMeta } from '../lib/quran'

export function AyahRose({ number }: { number: number }) {
  const gradientId = useId()
  const digits = String(number).length
  const fontSize = digits >= 3 ? 12.4 : digits === 2 ? 15.2 : 19.2
  return (
    <span className="ayah-rose" aria-label={`${number}. ayet`} role="img">
      <svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="42%" r="62%">
            <stop offset="0" stopColor="#fffdf8" />
            <stop offset="0.58" stopColor="#f8ecd0" />
            <stop offset="1" stopColor="#e5c98c" />
          </radialGradient>
        </defs>
        <path
          d="M22 1.5l5.1 5.2 7.1-1.1 1.2 7.1 5.5 4.6-3.3 6.4 1.1 7.1-7.1 1.6-4.2 5.8-5.4-3.9-5.4 3.9-4.2-5.8-7.1-1.6 1.1-7.1-3.3-6.4 5.5-4.6 1.2-7.1 7.1 1.1z"
          fill={`url(#${gradientId})`}
          stroke="#b88c3e"
          strokeWidth="1.2"
        />
        <circle cx="22" cy="22" r="12.4" fill="#fffdf8" stroke="#c79f51" strokeWidth="0.9" />
        <circle cx="22" cy="22" r="13.8" fill="none" stroke="#c79f51" strokeWidth="0.55" strokeDasharray="1.1 1.6" />
        <text
          x="22"
          y="22"
          textAnchor="middle"
          dominantBaseline="central"
          className="font-arabic"
          fill="#123f2e"
          stroke="#123f2e"
          strokeWidth="0.35"
          paintOrder="stroke"
          fontSize={fontSize}
          fontWeight="700"
        >
          {toArabicIndic(number)}
        </text>
      </svg>
    </span>
  )
}

export function PageDivider({ page }: { page: number }) {
  return (
    <div
      className="my-6 flex w-full items-center gap-3 px-1"
      role="separator"
      aria-label={`${page}. sayfa`}
    >
      <span
        className="h-px flex-1 bg-gradient-to-l from-gold-400/65 via-gold-400/35 to-transparent"
        aria-hidden="true"
      />
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-gold-600">
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-400" aria-hidden="true" />
        {page}. Sayfa
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-400" aria-hidden="true" />
      </span>
      <span
        className="h-px flex-1 bg-gradient-to-r from-gold-400/65 via-gold-400/35 to-transparent"
        aria-hidden="true"
      />
    </div>
  )
}

function BannerOrnament({ side }: { side: 'left' | 'right' }) {
  return (
    <span
      className={`surah-banner-ornament surah-banner-ornament-${side}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 96" className="h-full w-full" fill="none">
        <path
          d="M32 4c4.2 7.4 6.4 12.6 6.4 16.4 0 3.8-2.6 6.6-6.4 6.6s-6.4-2.8-6.4-6.6C25.6 16.6 27.8 11.4 32 4z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M50 20l5.4 9.4L64 32l-8.6 2.6L50 44l-5.4-9.4L36 32l8.6-2.6z"
          transform="translate(-14 0) scale(.72)"
          fill="currentColor"
          fillOpacity=".42"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M32 40l7.2 12.4L51 58l-11.8 5.6L32 76l-7.2-12.4L13 58l11.8-5.6z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="32" cy="58" r="6.4" stroke="currentColor" strokeWidth="1" />
        <circle cx="32" cy="58" r="2.2" fill="currentColor" fillOpacity=".65" />
        <path d="M32 78v14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      </svg>
    </span>
  )
}

export function SurahBanner({ surah, showBasmala = false }: { surah: SurahMeta; showBasmala?: boolean }) {
  return (
    <header className="surah-banner my-5 first:mt-0" aria-label={`${surah.number}. sure: ${surah.name}`}>
      <div className="surah-banner-frame h-auto pb-5">
        <span className="surah-banner-corner surah-banner-corner-tl" aria-hidden="true" />
        <span className="surah-banner-corner surah-banner-corner-tr" aria-hidden="true" />
        <span className="surah-banner-corner surah-banner-corner-bl" aria-hidden="true" />
        <span className="surah-banner-corner surah-banner-corner-br" aria-hidden="true" />
        <BannerOrnament side="right" />
        <BannerOrnament side="left" />

        <div className="surah-banner-content">
          <div className="flex items-center justify-center gap-3">
            <span className="surah-banner-rule" aria-hidden="true" />
            <span className="surah-banner-rank">Sure {surah.number}</span>
            <span className="surah-banner-rule" aria-hidden="true" />
          </div>

          <p
            lang="ar"
            dir="rtl"
            className="font-arabic surah-banner-arabic text-[clamp(1.75rem,3.4vw,2.25rem)] leading-[1.9] text-emerald-deep"
          >
            سُورَةُ {surah.arabicName}
          </p>
          <h2 className="font-display text-lg font-semibold leading-snug text-ink-950 sm:text-xl">
            {surah.name} Sûresi
          </h2>
          <p className="mt-1 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-ink-500">
            {surah.revelationPlace} · {surah.versesCount} ayet · {surah.pageStart}–{surah.pageEnd}. sayfa
          </p>

          {showBasmala && (
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic surah-banner-basmala mt-5 border-t border-gold-400/30 pt-4 text-[clamp(1.75rem,2.6vw,2.15rem)] leading-relaxed text-ink-900"
            >
              {basmalaLine()}
            </p>
          )}
        </div>
      </div>
    </header>
  )
}

export function JuzRose({ number, label = 'Cüz' }: { number: number; label?: string }) {
  return (
    <div className="juz-rose" aria-label={`${number}. ${label}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className="absolute inset-0 h-full w-full">
        <path
          d="M32 2l6.4 5.9 8.5-1.9 2.6 8.2 7.7 4-2.6 8.2 4 7.7-5.9 6.4-1.9 8.5-8.2 2.6-4 7.7-8.2-2.6-6.4 5.9-5.9-6.4-8.5 1.9-2.6-8.2-7.7-4 2.6-8.2-4-7.7 5.9-6.4 1.9-8.5 8.2-2.6 4-7.7 8.2 2.6z"
          fill="#fffdf8"
          stroke="#c79f51"
          strokeWidth="1.4"
        />
        <circle cx="32" cy="32" r="20" fill="#f7eedc" stroke="#c79f51" strokeWidth="0.9" />
        <circle cx="32" cy="32" r="22.5" fill="none" stroke="#c79f51" strokeWidth="0.55" strokeDasharray="1.4 1.9" />
      </svg>
      <span className="relative flex flex-col items-center leading-none text-gold-600">
        <span className="text-[0.48rem] font-extrabold uppercase tracking-[0.1em]">{label}</span>
        <span className="font-arabic text-[1.1rem]">{toArabicIndic(number)}</span>
        <span className="text-[0.58rem] font-bold text-ink-500">{number}</span>
      </span>
    </div>
  )
}

export function HizbMark({ number, juz }: { number: number; juz: number }) {
  return (
    <div className="flex items-center gap-3 py-1" aria-label={`${juz}. cüz, ${number}. hizb`}>
      <span className="h-px flex-1 bg-gold-400/40" aria-hidden="true" />
      <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/45 bg-parchment-100/70 px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-400" aria-hidden="true" />
        {juz}. Cüz · {number}. Hizb
      </span>
      <span className="h-px flex-1 bg-gold-400/40" aria-hidden="true" />
    </div>
  )
}

export function JuzMark({ number }: { number: number }) {
  return (
    <div className="flex items-center gap-3 py-1" aria-label={`${number}. cüz başlangıcı`}>
      <span className="h-px flex-1 bg-gold-400/50" aria-hidden="true" />
      <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-gold-200/35 px-3.5 py-1 text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-gold-600">
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" aria-hidden="true" />
        {number}. Cüz
      </span>
      <span className="h-px flex-1 bg-gold-400/50" aria-hidden="true" />
    </div>
  )
}

export function LoadingBlock({ label = 'Sayfa yükleniyor…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gold-400/30 bg-cream/70 px-6 py-16 text-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/35 border-t-emerald-deep" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink-500">{label}</p>
    </div>
  )
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-[#b85644]/30 bg-[#fdf3ef] px-6 py-10 text-center" role="alert">
      <p className="font-display text-lg font-semibold text-ink-950">İçerik yüklenemedi</p>
      <p className="mt-1.5 text-sm text-ink-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full bg-emerald-deep px-5 py-2 text-sm font-bold text-cream transition hover:bg-emerald-mid"
        >
          Tekrar dene
        </button>
      )}
    </div>
  )
}
