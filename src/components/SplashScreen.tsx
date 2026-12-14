import { QuranBook } from './QuranBook'

type SplashScreenProps = {
  leaving: boolean
}

export function SplashScreen({ leaving }: SplashScreenProps) {
  return (
    <div
      data-testid="splash-screen"
      className={`splash-screen ${leaving ? 'splash-screen--leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Kur'an Defteri hazırlanıyor"
    >
      <div className="splash-pattern bg-arabesque" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <QuranBook animated className="splash-book h-44 w-auto sm:h-52" />

        <p
          lang="ar"
          dir="rtl"
          className="splash-arabic font-arabic text-2xl leading-relaxed text-gold-600 sm:text-[1.7rem]"
        >
          وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
        </p>
        <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-emerald-deep sm:text-4xl">
          Kur'an Defteri
        </p>
        <p className="mt-2 text-[0.66rem] font-extrabold uppercase tracking-[0.26em] text-ink-500 sm:text-xs">
          Mushaf &amp; Çalışma Defteri
        </p>

        <div className="splash-loader mt-8" aria-hidden="true">
          <span />
        </div>
        <p className="mt-4 text-xs font-medium text-ink-500">Mushaf ve defteriniz hazırlanıyor…</p>
      </div>

      <p className="absolute bottom-6 left-0 right-0 z-10 px-6 text-center text-[0.68rem] font-medium tracking-wide text-ink-500">
        Çevrimdışı çalışır · Notlarınız sizde kalır
      </p>
    </div>
  )
}
