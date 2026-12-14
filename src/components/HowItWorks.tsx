import { CheckCircle2 } from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Aç ve oku',
    description:
      'Mushaf sayfaları arasında gez veya kesintisiz akışa geç. Kaldığın sayfa, ayet ve defter satırı seni bekler.',
  },
  {
    number: '02',
    title: 'Satırın karşısına yaz',
    description:
      'Defterde ayetin hizasındaki çizgiye tıkla, doğrudan yazmaya başla. Her karakter cihazında otomatik kaydedilir.',
  },
  {
    number: '03',
    title: 'Dilediğin yerde yedekle',
    description:
      'İstersen Google hesabınla giriş yap. Notların, yer imlerin ve son sayfan kendi Drive alanında güvenle dursun.',
  },
]

const assurances = ['Hesap açmak zorunlu değil', 'Çevrimdışı çalışır', 'Ücretsizdir']

export function HowItWorks() {
  return (
    <section id="nasil-calisir" className="relative scroll-mt-24 overflow-hidden bg-emerald-deep py-20 text-cream sm:py-24">
      <div className="bg-arabesque pointer-events-none absolute inset-0 opacity-[0.09] invert" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-emerald-mid/50 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.24em] text-gold-300">Sade bir akış</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-[2.65rem]">
            Üç adımda okumaya ve
            <span className="block italic text-gold-300">not almaya başlayın</span>
          </h2>
          <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-10 bg-gold-300/50" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold-300" />
            <span className="h-px w-10 bg-gold-300/50" />
          </div>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.number}
              className="relative rounded-2xl border border-cream/10 bg-cream/[0.055] p-6 backdrop-blur-sm"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-300/40 bg-emerald-deep/50 font-display text-lg font-semibold text-gold-300">
                {step.number}
              </span>
              <h3 className="mt-5 font-display text-[1.4rem] font-semibold text-cream">{step.title}</h3>
              <p className="mt-2.5 text-[0.92rem] leading-7 text-cream/75">{step.description}</p>
            </li>
          ))}
        </ol>

        <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm font-semibold text-cream/85">
          {assurances.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-gold-300" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
