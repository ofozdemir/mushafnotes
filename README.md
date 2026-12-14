# Kur'an Defteri

Mushaf & Çalışma Defteri PWA — Kur'an-ı Kerim'i 604 sayfalık Mushaf düzeninde veya kesintisiz akışta okumak, Türkçe satır arası meali takip etmek ve ayet satırlarıyla hizalı çizgili deftere not almak için geliştirilen ücretsiz web uygulaması.

> Durum: **Faz 2 tamamlandı** (Dexie şeması, Kur'an veri katmanı, Mushaf ve kesintisiz okuma modları, katalog). Uygulama kabuğu Vite + React + TypeScript + Tailwind CSS v4 üzerinde çalışır.

## Teknoloji

- Vite 8, React 19, TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`), Lucide ikonları
- `vite-plugin-pwa` (Workbox `generateSW`, otomatik güncelleme, çevrimdışı kabuk ve Kur'an veri parçaları önbelleği)
- Dexie.js / IndexedDB (notlar, yer imleri, okuma geçmişi, ayarlar)
- Google Fonts: Playfair Display, Manrope, Amiri Quran, Caveat, Architects Daughter
- İlerleyen fazlar: çizgili defter ve yer imleri (Faz 3), çevrimiçi tilavet (Faz 4), Google Identity Services + Drive `appDataFolder` (Faz 5)

## Komutlar

```bash
npm install
npm run dev            # Geliştirme sunucusu
npm run lint           # oxlint
npm run build          # tsc -b && vite build (PWA dahil)
npm run preview        # Üretim çıktısını önizle
npm run check          # lint + build
npm run quran:generate # Kur'an Arapça metni + Diyanet mealini statik parçalara üret
npm run icons:generate # SVG kaynaklarından favicon, PNG ikonlar ve OG görseli üret
npm run seo:generate   # site.config.json'dan robots.txt ve sitemap.xml üret
```

## Okuma Rotaları

- `/` — Tanıtım ve giriş sayfası
- `/oku` — Kaldığınız yerden okumaya devam (varsayılan: Mushaf modu)
- `/oku/sayfa/1` … `/oku/sayfa/604` — Sayfa sayfa Mushaf görünümü
- `/sure/1` … `/sure/114` — Kesintisiz akışta ilgili sure (isteğe bağlı `?ayet=2:45`)

## Yapı

```text
public/
  favicon.svg, favicon-*.png, apple-touch-icon.png, og-image.png
  icons/                 PWA ikonları (192, 512, maskable 512)
  quran/                 Üretilmiş statik veri: meta.json, pages/001–604.json, surahs/001–114.json
  robots.txt, sitemap.xml
  llms.txt, llms-full.txt
  auth.html              Google girişi, gizlilik ve veri saklama dokümanı
scripts/
  icons/                 Favicon/ikon SVG kaynakları
  generate-icons.mjs     sharp ile PNG türevleri + OG görseli
  generate-seo.mjs       robots.txt + sitemap.xml üretici
  generate-quran-data.mjs AlQuran Cloud + Quran.com API'den sayfa/sure parçaları
  og-image.svg
site.config.json         Kanonik site adresi ve SEO sabitleri
src/
  App.tsx                Tanıtım / okuyucu rota seçimi
  db/database.ts         Dexie şeması (notes, bookmarks, readingProgress, settings)
  hooks/                 Splash ve okuyucu ayarları
  lib/                   Kur'an veri yükleyici, Arapça yardımcıları, rota ayrıştırıcı
  reader/                Mushaf sayfası, kesintisiz akış, katalog, süslemeler, sayfa kontrolleri
  data/features.ts
  components/            Splash, QuranBook, Header, Hero, HeroPreview, FeatureGrid, HowItWorks, About, Footer
  index.css              Tailwind teması, Splash, Mushaf ve okuyucu stilleri
```

## SEO / GEO

- Kanonik adres `site.config.json` içindeki `siteUrl` alanından gelir (varsayılan: `https://defter.farukozdemir.com`). Deploy adresi değişirse bu alanı, `index.html` ve `public/auth.html` içindeki canonical/OG adreslerini, `public/llms*.txt` bağlantılarını güncelleyip `npm run seo:generate` çalıştırın.
- `sitemap.xml` ana sayfa, `auth.html` ve 114 sure rotasını (`/sure/1` … `/sure/114`) içerir.
- `robots.txt` arama motorlarına ve yaygın yapay zekâ tarayıcılarına açıktır.
- Sayfa içeriği görünür ve doğal Türkçe metinlerden oluşur; gizli metin tekniği kullanılmaz.

## Vercel

`vercel.json` uzantısız rotaları (`/sure/1`, `/oku/sayfa/12` gibi) `/index.html` dosyasına yönlendirir; statik dosyalar doğrudan sunulur. Build komutu `npm run build`, çıktı dizini `dist` olarak ayarlanmalıdır.

## İlerleme

Ayrıntılı mimari kararlar, tamamlanan modüller ve commit günlüğü için [`progress.md`](./progress.md) dosyasına bakın.
