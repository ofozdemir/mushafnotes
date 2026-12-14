import { features } from '../data/features'

export function FeatureGrid() {
  return (
    <section id="ozellikler" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.24em] text-gold-600">Neler var?</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink-950 sm:text-[2.65rem]">
            Okumayı ve çalışmayı kolaylaştıran
            <span className="block italic text-emerald-deep">tek bir sakin alan</span>
          </h2>
          <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-10 bg-gold-400/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold-400" />
            <span className="h-px w-10 bg-gold-400/60" />
          </div>
          <p className="mt-5 text-[0.98rem] leading-7 text-ink-700">
            Mushaf okumak, meali takip etmek ve not almak birbirinden kopuk adımlar olmasın. İhtiyacınız olan
            araçlar aynı sayfada, dikkatinizi dağıtmadan yanınızda olsun.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <li
                key={feature.title}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold-400/25 bg-cream/80 p-6 shadow-[0_18px_40px_-34px_rgba(19,32,27,0.35)] transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:bg-cream hover:shadow-card"
              >
                <span
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold-400 via-gold-500 to-emerald-mid transition-transform duration-500 group-hover:scale-x-100"
                  aria-hidden="true"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/35 bg-gradient-to-br from-parchment-100 to-cream text-emerald-deep shadow-inner transition-colors duration-300 group-hover:border-gold-400/70">
                  <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-[1.35rem] font-semibold leading-snug text-ink-950">
                  {feature.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[0.92rem] leading-7 text-ink-700">{feature.description}</p>
                <p className="mt-5 border-t border-gold-400/20 pt-3 text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
                  {feature.meta}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
