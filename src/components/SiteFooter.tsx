const discoverLinks = [
  { label: 'Mushaf\'ı Aç', href: '/oku' },
  { label: 'Özellikler', href: '#ozellikler' },
  { label: 'Nasıl Çalışır?', href: '#nasil-calisir' },
  { label: 'Hakkında', href: '#hakkinda' },
  { label: 'Önizleme', href: '#onizleme' },
]

const resourceLinks = [
  { label: 'Gizlilik ve veri saklama', href: '/auth.html' },
  { label: 'LLM özeti (llms.txt)', href: '/llms.txt' },
  { label: 'Tam açıklama (llms-full.txt)', href: '/llms-full.txt' },
  { label: 'GitHub deposu', href: 'https://github.com/ofozdemir/mushafnotes' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-gold-400/30 bg-parchment-100/55">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.8fr_1fr]">
          <div>
            <a href="#top" className="inline-flex items-center gap-3">
              <img
                src="/favicon.svg"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-xl shadow-[0_10px_22px_-12px_rgba(15,76,58,0.6)]"
              />
              <span className="flex flex-col leading-none">
                <span className="font-display text-xl font-bold tracking-tight text-ink-950">Kur'an Defteri</span>
                <span className="mt-1 text-[0.6rem] font-extrabold uppercase tracking-[0.18em] text-ink-500">
                  Mushaf &amp; Çalışma Defteri
                </span>
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-7 text-ink-700">
              Mushaf'ı sayfa sayfa veya kesintisiz akışta okuyun, satır arası Türkçe meali takip edin ve ayetlerin
              karşısına kendi notlarınızı alın. Çevrimdışı çalışır, verileriniz önce sizde kalır.
            </p>
            <p className="mt-3 text-xs leading-6 text-ink-500">
              Ana ekranınıza ekleyerek kurulabilir uygulama olarak kullanabilirsiniz. Hesap açmak zorunlu değildir.
            </p>
          </div>

          <nav aria-label="Keşfet bağlantıları">
            <h2 className="font-display text-base font-semibold text-ink-950">Keşfet</h2>
            <ul className="mt-4 space-y-2.5">
              {discoverLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm font-medium text-ink-700 transition-colors hover:text-gold-600">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Kaynak bağlantıları">
            <h2 className="font-display text-base font-semibold text-ink-950">Kaynaklar</h2>
            <ul className="mt-4 space-y-2.5">
              {resourceLinks.map((link) => {
                const external = link.href.startsWith('http')
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm font-medium text-ink-700 transition-colors hover:text-gold-600"
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {link.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-gold-400/25 pt-6 text-xs leading-6 text-ink-500 lg:flex-row lg:items-center lg:justify-between">
          <p>© 2026 Kur'an Defteri. Bağımsız bir çalışma aracıdır; resmî bir kurum yayını değildir.</p>
          <p>
            Yazı tipleri: Playfair Display, Manrope, Amiri Quran, Caveat ve Architects Daughter (Google Fonts).
          </p>
        </div>
      </div>
    </footer>
  )
}
