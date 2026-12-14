import { Bookmark, Check, Headphones, PenLine, Volume2 } from 'lucide-react'

const previewNotes = [
  'Bismillah ile başla…',
  'Bugünün notu: Rahmet',
  '• Sabır: genişlik + kolaylık',
  '• Şükür için üç madde yaz',
]

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[36rem] animate-fade-up [animation-delay:140ms] lg:max-w-none">
      <div
        className="pointer-events-none absolute -inset-3 -rotate-2 rounded-[2rem] border border-gold-400/35 bg-emerald-deep/[0.06]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -inset-1 rotate-1 rounded-[1.9rem] border border-gold-400/45 bg-cream/50"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-[1.75rem] border border-gold-400/50 bg-cream shadow-paper">
        <div className="flex items-center justify-between gap-3 border-b border-gold-400/25 bg-gradient-to-r from-parchment-100 via-cream to-parchment-100 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-gold-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-mid/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-deep/20" />
          </div>
          <div className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
            <PenLine className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            Okuma + Defter
          </div>
          <span className="rounded-full border border-gold-400/40 bg-cream px-2.5 py-1 text-[0.56rem] font-extrabold uppercase tracking-wider text-gold-600">
            Temsilî
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="mushaf-preview relative border-b border-gold-400/30 px-4 py-5 sm:border-b-0 sm:border-r sm:px-5 sm:py-6">
            <div className="tezhip-frame relative rounded-xl bg-[#fffdf8] px-3.5 py-4 sm:px-4">
              <p className="text-center text-[0.56rem] font-extrabold uppercase tracking-[0.18em] text-gold-600">
                Fâtiha Sûresi
              </p>
              <div className="mt-2 flex items-center justify-center gap-2" aria-hidden="true">
                <span className="h-px w-8 bg-gold-400/60" />
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-400" />
                <span className="h-px w-8 bg-gold-400/60" />
              </div>

              <p
                lang="ar"
                dir="rtl"
                className="font-arabic mt-3 text-center text-[1.08rem] leading-[2.05] text-ink-950 sm:text-[1.14rem]"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                <span className="ayah-medallion" aria-label="1. ayet">
                  ١
                </span>
              </p>
              <p className="mt-1 text-center text-[0.68rem] leading-5 text-ink-500">
                Rahmân ve Rahîm olan Allah'ın adıyla.
              </p>

              <p
                lang="ar"
                dir="rtl"
                className="font-arabic mt-2.5 text-center text-[1.08rem] leading-[2.05] text-ink-950 sm:text-[1.14rem]"
              >
                الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
                <span className="ayah-medallion" aria-label="2. ayet">
                  ٢
                </span>
              </p>
              <p className="mt-1 text-center text-[0.68rem] leading-5 text-ink-500">
                Hamd, âlemlerin Rabbi olan Allah'a mahsustur.
              </p>

              <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
                <span className="h-1 w-1 rounded-full bg-gold-400/70" />
                <span className="h-1 w-1 rounded-full bg-gold-400/50" />
                <span className="h-1 w-1 rounded-full bg-gold-400/70" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 text-[0.62rem] font-semibold text-ink-500">
              <span>1. Sayfa</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-2 py-1 text-[0.58rem] font-bold text-emerald-deep">
                <Bookmark className="h-3 w-3" aria-hidden="true" />
                Kaldığım yer
              </span>
            </div>
          </div>

          <div className="notebook-preview relative overflow-hidden px-4 py-5 sm:px-5 sm:py-6">
            <div className="mb-2 flex items-center justify-between gap-2 pl-8">
              <span className="font-hand text-xl font-bold leading-none text-emerald-deep">Defterim</span>
              <span className="text-[0.56rem] font-bold uppercase tracking-wider text-ink-500">Caveat</span>
            </div>

            <div
              className="notebook-lines pl-8 font-hand text-[1.08rem] font-semibold leading-[2rem] text-ink-900 sm:text-[1.12rem]"
              aria-label="Örnek defter notları"
            >
              {previewNotes.map((note, index) => (
                <p key={note} className="m-0 h-8 whitespace-nowrap">
                  {note}
                  {index === 3 && <span className="notebook-caret" aria-hidden="true" />}
                </p>
              ))}
              <p className="m-0 h-8" aria-hidden="true" />
              <p className="m-0 h-8" aria-hidden="true" />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 pl-8 text-[0.6rem] font-semibold text-ink-500">
              <span className="inline-flex items-center gap-1 text-emerald-mid">
                <Check className="h-3 w-3" aria-hidden="true" />
                Otomatik kaydedildi
              </span>
              <span>IndexedDB</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -right-3 top-20 hidden items-center gap-2 rounded-2xl border border-gold-400/40 bg-cream px-3 py-2 text-xs font-bold text-emerald-deep shadow-card sm:flex lg:-right-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-soft">
          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span>
          Tilavet takibi
          <span className="block text-[0.6rem] font-semibold text-ink-500">Ayet 2 vurgulanıyor</span>
        </span>
      </div>

      <div className="absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-2xl border border-gold-400/40 bg-cream px-3 py-2 text-xs font-bold text-emerald-deep shadow-card sm:flex lg:-left-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-300/35 text-gold-600">
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span>
          604 sayfa
          <span className="block text-[0.6rem] font-semibold text-ink-500">Mushaf &amp; kesintisiz akış</span>
        </span>
      </div>
    </div>
  )
}
