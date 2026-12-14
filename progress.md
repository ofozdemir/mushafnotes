# Kur'an Defteri — İlerleme Günlüğü

> Mushaf & Çalışma Defteri PWA projesi
> Başlangıç: 2026-12-15

## Faz Durumu

| Faz | Kapsam | Durum |
| --- | --- | --- |
| Faz 1 | Kurulum, marka, Splash, PWA & SEO temeli | Tamamlandı |
| Faz 2 | Kur'an veri katmanı & Mushaf görünümü | Bekliyor |
| Faz 3 | Çizgili defter & yer imleri | Bekliyor |
| Faz 4 | Seslendirme & imleç takibi | Bekliyor |
| Faz 5 | Google Auth & Drive senkronizasyonu | Bekliyor |

## Mimari Kararlar

- **Uygulama kabuğu:** Vite 8 + React 19 + TypeScript (SPA). Vercel'de statik deploy ve ileride Tauri v2 ile masaüstü/mobil paketleme için sıfır sürtünmeli temel.
- **Stil:** Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide ikonları + projeye özel SVG süslemeler. Renk paleti: parşömen, zümrüt yeşili, altın ve mürekkep.
- **PWA:** `vite-plugin-pwa` 2 (Workbox `generateSW`), `registerType: 'autoUpdate'`, çevrimdışı uygulama kabuğu ve Google Fonts için çalışma zamanı önbelleği (`StaleWhileRevalidate` / `CacheFirst`). Manifest'te `any` ve `maskable` ikonlar ayrı tanımlandı.
- **Marka:** Açık Kur'an kitabı formunda özel SVG favicon (`scripts/icons/icon.svg`); `sharp` ile üretilen 16/32/180/192/512 PNG türevleri, 512 maskable ikon ve 1200×630 OG görseli. Üretim `npm run icons:generate` ile tekrarlanabilir.
- **Splash:** `useAppReady` en az 1,5 sn görünürlük, yazı tipleri için en fazla 2,2 sn bekleme ve 600 ms yumuşak kapanış uygular. Ortada animasyonlu açık Mushaf SVG'si, Arapça "وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا" ifadesi ve marka adı bulunur. `prefers-reduced-motion` desteği vardır.
- **Tipografi:** Playfair Display (başlıklar), Manrope (arayüz), Amiri Quran (Arapça), Caveat ve Architects Daughter (defter) Google Fonts üzerinden yüklenir; çevrimdışı için Workbox önbelleğine alınır.
- **Site adresi:** `https://mushafnotes.vercel.app` varsayılan kanonik adres olarak `site.config.json` içinde tutulur. `robots.txt` ve `sitemap.xml` bu dosyadan `npm run seo:generate` ile üretilir.
- **SEO/GEO:** `robots.txt`, `sitemap.xml` (ana sayfa + `auth.html` + 114 sure rotası = 116 URL), `llms.txt`, `llms-full.txt`, herkese açık `auth.html` gizlilik/veri dokümanı, JSON-LD `WebSite` + `WebApplication` ve sayfa kaynağında görünür doğal Türkçe `<article>` metni. Gizli metin/anahtar kelime doldurma tekniği kullanılmaz.
- **Vercel:** `vercel.json` uzantısız rotaları `/index.html` dosyasına yönlendirir; `sw.js` için yeniden doğrulama, temel güvenlik başlıkları ve manifest içerik tipi tanımlıdır.
- **Yerel veri (Faz 2+):** Dexie.js / IndexedDB. Notlar, yer imleri ve okuma geçmişi yalnızca cihazda tutulur.
- **Kur'an verisi (Faz 2+):** Hafif, önbelleklenebilir statik chunk/JSON yapıları; Arapça metin ve Türkçe meal. Tüm metin tek dosyaya gömülmeyecek.
- **Bulut yedek (Faz 5):** Google Identity Services (OAuth 2.0, tarayıcı token modeli) + Google Drive `appDataFolder`. Sunucu yok; yalnızca kullanıcının kendi Drive alanına JSON yedek.

## Tamamlanan Modüller

- [x] Depo başlatma ve ilerleme günlüğü
- [x] Vite + React + TypeScript + Tailwind + PWA kurulumu
- [x] Marka kimliği: SVG favicon, PNG ikon seti, maskable ikon, OG görseli, manifest
- [x] Animasyonlu Splash ekranı ve yumuşak geçiş
- [x] Ana sayfa kabuğu: Header (mobil menü), Hero + temsilî Mushaf/Defter önizlemesi, özellik kartları, üç adımlık akış, hakkında makalesi, footer
- [x] SEO dosyaları: `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `auth.html`
- [x] Vercel SPA yapılandırması ve doğrulama

## Doğrulama (Faz 1)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 31 ön-önbellek girdisi üretti.
- Playwright + Chrome ile 360, 390, 768, 1024 ve 1440 px genişliklerde yatay taşma yok; konsol hatası yok; tek `<h1>`.
- Service worker kurulumu ve çevrimdışı yeniden yükleme testi: uygulama kabuğu ve içerik çevrimdışı açıldı.
- Mobil menü aç/kapat ve bağlantıyla kapanma testi: başarılı.
- `auth.html` 1280 ve 390 px genişlikte taşmasız; iç bağlantılar 200 döndü.
- Lighthouse (yerel önizleme): Accessibility 100, Best Practices 100, SEO 100; itiraz (failure) yok.
- Üretim bağımlılıkları `npm audit --omit=dev`: 0 güvenlik açığı. (Geliştirme bağımlılığı `vite-plugin-pwa > workbox-build > glob/minimatch` zincirinde 4 orta seviye uyarı; üretim çıktısını etkilemez, zorlayıcı sürüm düşürmesi yapılmadı.)

## Commit Geçmişi

### 2026-12-15 — Faz 1 tamamlandı

`git log --oneline` (Faz 1 özellik commit'i sonrası):

```text
7fbe3c9 feat: complete phase 1 foundation with PWA and SEO
```

- **7fbe3c9** — Vite + React + TypeScript + Tailwind + PWA kurulumu, açık Mushaf SVG favicon ve PNG ikon seti, animasyonlu Splash, ana sayfa kabuğu, `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `auth.html`, Vercel yapılandırması ve doğrulama.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.
