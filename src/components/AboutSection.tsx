import { ArrowRight, Check } from 'lucide-react'

const audienceItems = [
  'Günlük Kur’an okuma düzenini takip etmek isteyenler',
  'Ayetler üzerine not alan öğrenciler ve öğreticiler',
  'Kaldığı yeri ve notlarını kaybetmek istemeyen okurlar',
]

export function AboutSection() {
  return (
    <section id="hakkinda" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div>
          <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.24em] text-gold-600">Hakkında</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink-950 sm:text-[2.65rem]">
            Kur'an Defteri
            <span className="block italic text-emerald-deep">nedir?</span>
          </h2>

          <div className="mt-7 rounded-2xl border border-gold-400/30 bg-cream/85 p-6 shadow-[0_18px_40px_-34px_rgba(19,32,27,0.35)]">
            <h3 className="font-display text-lg font-semibold text-ink-950">Kimler için hazırlandı?</h3>
            <ul className="mt-4 space-y-3">
              {audienceItems.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-ink-700">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                    <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <a
            href="/auth.html"
            className="group mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-deep transition-colors hover:text-gold-600"
          >
            Google girişi ve veri saklama hakkında ayrıntılar
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>

        <article className="relative rounded-[1.75rem] border border-gold-400/25 bg-cream/70 p-7 shadow-[0_24px_60px_-42px_rgba(19,32,27,0.4)] sm:p-9">
          <span
            className="absolute right-7 top-7 hidden h-10 w-10 rounded-full border border-gold-400/30 bg-parchment-50 sm:block"
            aria-hidden="true"
          />
          <span
            className="absolute right-[2.9rem] top-[2.9rem] hidden h-2 w-2 rotate-45 bg-gold-400 sm:block"
            aria-hidden="true"
          />

          <div className="max-w-[36rem] space-y-5 text-[0.98rem] leading-8 text-ink-700">
            <p>
              <strong className="font-bold text-ink-950">Kur'an Defteri</strong>, Kur'an-ı Kerim'i düzenli biçimde
              okumak ve okudukları üzerine not almak isteyenler için hazırlanmış ücretsiz bir çalışma aracıdır.
              Mushaf'ı alıştığımız sayfa düzeninde sunar; her ayetin altında Türkçe mealini gösterir ve sayfanın
              hemen yanına çizgili bir defter açar.
            </p>
            <p>
              Buradaki amaç okumayı hızlandırmak değil, kolaylaştırmaktır. Bir ayetin karşısına düşülen kısa bir
              not sonraki sayfada kaybolmaz; uygulama notun hangi sayfada ve hangi satırda olduğunu hatırlar. İsim
              verilebilen yer imleri sayesinde kaldığınız ayete ya da defterdeki bir satıra her zaman tek
              dokunuşla dönebilirsiniz.
            </p>
            <p>
              Kur'an Defteri hesap açmanızı zorunlu tutmaz. Notlarınız, yer imleriniz ve okuma geçmişiniz önce
              kullandığınız cihazda saklanır; internet olmasa bile Mushaf'ı okuyabilir ve defterinize yazabilirsiniz.
              Dilerseniz Google hesabınızla giriş yaparak bu bilgileri kendi Google Drive alanınıza yedekler, başka
              bir cihazda kaldığınız yerden devam etmek için zarif bir bildirim alırsınız.
            </p>
            <p>
              Uygulama bağımsız bir çalışmadır; resmî bir kurum yayını değildir. Amacı, Kur'an okumayı ve üzerine
              çalışmayı gündelik hayatın sade bir parçası hâline getiren sessiz, güvenilir ve erişilebilir bir araç
              sunmaktır.
            </p>
          </div>
        </article>
      </div>
    </section>
  )
}
