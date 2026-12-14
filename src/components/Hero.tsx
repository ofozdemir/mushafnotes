import { ArrowRight, BookOpen, LockKeyhole, ShieldCheck, Sparkles, WifiOff } from 'lucide-react'
import { HeroPreview } from './HeroPreview'

const trustItems = [
  { icon: WifiOff, label: 'Çevrimdışı çalışır' },
  { icon: LockKeyhole, label: 'Hesap zorunlu değil' },
  { icon: ShieldCheck, label: 'Veriler sizde kalır' },
]

export function Hero() {
  return (
    <section id="onizleme" className="relative scroll-mt-24 overflow-hidden">
      <div
        className="bg-arabesque pointer-events-none absolute inset-0 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_65%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-emerald-mid/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 top-8 h-[28rem] w-[28rem] rounded-full bg-gold-300/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.02fr_1.1fr] lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/45 bg-cream/75 px-3.5 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-gold-600 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Mushaf &amp; Çalışma Defteri
          </p>

          <h1 className="mt-6 font-display text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink-950 sm:text-6xl xl:text-[4.2rem]">
            Mushafını oku,{' '}
            <span className="mt-1 block italic text-emerald-deep">satır arasına</span>{' '}
            <span className="block italic text-gold-600">notunu yaz.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-ink-700 sm:text-lg sm:leading-9">
            <strong className="font-bold text-ink-900">Kur'an Defteri</strong>, 604 sayfalık Mushaf düzenini,
            Türkçe satır arası meali ve çizgili çalışma defterini aynı ekranda buluşturur. Çevrimdışı çalışır;
            notlarınız önce sizin cihazınızda kalır.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="/oku"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-sm font-bold text-cream shadow-[0_18px_32px_-18px_rgba(15,76,58,0.9)] transition hover:-translate-y-0.5 hover:bg-emerald-mid"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Mushaf'ı aç
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#ozellikler"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-deep/15 bg-cream/80 px-5 py-3 text-sm font-bold text-emerald-deep transition hover:border-gold-400 hover:bg-cream"
            >
              Özellikleri keşfet
            </a>
            <a
              href="/auth.html"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-deep/15 bg-cream/80 px-5 py-3 text-sm font-bold text-emerald-deep transition hover:border-gold-400 hover:bg-cream"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Gizlilik yaklaşımı
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-[0.82rem] font-semibold text-ink-700">
            {trustItems.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.label} className="inline-flex items-center gap-2">
                  <Icon className="h-4 w-4 text-emerald-mid" aria-hidden="true" />
                  {item.label}
                </li>
              )
            })}
          </ul>
        </div>

        <HeroPreview />
      </div>
    </section>
  )
}
