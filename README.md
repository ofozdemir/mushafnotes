# Kur'an Defteri

Mushaf & Çalışma Defteri PWA — Kur'an-ı Kerim'i 604 sayfalık Mushaf düzeninde veya kesintisiz akışta okumak, Türkçe satır arası meali takip etmek ve ayet satırlarıyla hizalı çizgili deftere not almak için geliştirilen ücretsiz web uygulaması.

> Durum: **Faz 13 tamamlandı** (Dexie şeması, Kur'an veri katmanı, 15 satırlık Mushaf ve kesintisiz okuma modları, katalog, çizgili çalışma defteri, satır içi biçimlendirme, isimlendirilebilir yer imleri, çevrimiçi tilavet takibi ve çevrimdışı ses önbelleği, isteğe bağlı Google Drive yedeği, ayet etkileşim paneli, kelime sözlüğü, Türkçe tefsir, güçlendirilmiş PWA önbelleği, akıllı PWA kurulum önerisi, sadeleşmiş gezinme ve hızlı sayfa/ayet atlama). Uygulama kabuğu Vite + React + TypeScript + Tailwind CSS v4 üzerinde çalışır.

## Teknoloji

- Vite 8, React 19, TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`), Lucide ikonları
- `vite-plugin-pwa` (Workbox `generateSW`, otomatik güncelleme, çevrimdışı kabuk ve Kur'an veri parçaları önbelleği)
- Dexie.js / IndexedDB (notlar, yer imleri, okuma geçmişi, ayarlar)
- Google Fonts: Playfair Display, Manrope, Amiri Quran, Caveat, Architects Daughter
- Tilavet: EveryAyah ayet bazlı MP3 CDN'i (HTMLAudioElement), seçilebilir hafız tercihi IndexedDB'de
- Bulut yedeği (isteğe bağlı): Google Identity Services (OAuth 2.0 token modeli) + Google Drive API `appDataFolder`; sunucu yoktur, yalnızca kullanıcının kendi Drive uygulama klasörüne JSON yedek yazılır

## Çalışma Defteri ve Yer İmleri

- Mushaf sayfasının yanında (masaüstünde yan yana, mobilde Mushaf/Defter sekmesiyle) satır bazlı çizgili defter
- Satıra tıklayınca doğrudan düzenleme, Enter/ok tuşlarıyla satır geçişi, boş satırların otomatik yönetimi
- Caveat ve Architects Daughter el yazısı fontları arasında geçiş; tercih IndexedDB'de saklanır
- Satır içi biçimlendirme: `*kalın*`, `_italik_`, `~üstü çizili~`, `` `vurgu` ``, `==fosforlu==`; aktif satırda Ctrl/Cmd+B ve Ctrl/Cmd+I kısayolları, satırdan çıkınca biçimlenmiş görünüm
- Yazımlar debounce ile IndexedDB'ye ham metin olarak kaydedilir
- Ayetlere özel adla eklenen, defter satırlarına ise not metninden otomatik adlandırılan (boş satırlarda `Sayfa N · Satır M`) yer imleri; katalogdaki "Yer İmi" sekmesinden tıklayınca ilgili sayfa/ayet/satır kaydırılıp vurgulanır, her yer imi satır içi kalem ikonuyla yeniden adlandırılabilir (Enter/onay ile kaydet, Esc ile iptal), silme öncesinde satır içi `Vazgeç / Sil` onayı istenir

## Ayet Etkileşimi, Kelime Sözlüğü ve Tefsir

- Mushaf veya akış modunda bir ayete tıklayınca, sağ tıklayınca veya mobilde uzun basınca alttan açılan panelde üç aksiyon sunulur:
  - **Kopyala:** Arapça ayet, Türkçe meal ve `Sure Adı, Sure:Ayet` referansını panoya kopyalar; "Kopyalandı" bildirimi gösterir
  - **Kelime Sözlüğü:** Ayetin kelimelerini Arapça yazılışı, okunuşu, kökü ve Türkçe kelime anlamıyla listeler; veri Quran.com API v4 kelime uç noktası ve Quranic Arabic Corpus kök verisinden alınır, IndexedDB'de önbelleklenir
  - **Tefsir:** Ayetin Türkçe Muhtasar Tefsir metnini (Iqra API) okunaklı bir panelde gösterir; sure tefsiri IndexedDB'ye önbelleklenir, çevrimdışıyken önbellekten okunur
- Kelime sözlüğü ve tefsir paneli çevrimdışıyken daha önce açılan içerikleri önbellekten gösterir, önbellekte olmayan içerik için nazik bir bilgi verir

## Tilavet ve Takip

- Masaüstünde sağ alt köşede yüzen kapatılabilir mini oynatıcı (sayfa içeriğini itmez), mobilde alt bardaki Play/Pause ve ince mini-bar üzerinden yönetim; 6 hafız arasından seçim (`settings.reciterId` olarak saklanır)
- Ayet bazlı EveryAyah MP3 kaynağı; oynat/duraklat, önceki/sonraki ayet, ilerleme çubuğu, oynatma hızı ve otomatik sonraki ayete geçiş
- Çalan ayet Mushaf sayfasında ve kesintisiz akışta vurgulanır; "Takip" açıkken Mushaf sayfası ve akış konumu okunan ayete göre otomatik kayar
- Ayet surah sonuna gelince bir sonraki sureye geçer; çevrimdışıyken oynatılamayan ses için panelde ve bildirimde internet gerektiği nazikçe bildirilir
- Dinlenen ayet sesleri IndexedDB'ye ve Service Worker önbelleğine alınır; daha önce dinlenmiş ayetler çevrimdışıyken de oynatılabilir

## Google Drive Yedeği (İsteğe Bağlı)

- Yerel kullanım her zaman açıktır; Google ile giriş zorunlu değildir. Üst bardaki "Yedek" düğmesi yedek panelini açar.
- Giriş yapan kullanıcının notları, yer imleri ve son okuma konumu (sayfa/sure/ayet) Google Drive hesabında yalnızca bu uygulamaya görünen `appDataFolder` içinde `mushafnotes-backup.json` dosyasına yedeklenir.
- Notlarda ve yer imlerinde silme işlemleri tombstone kayıtlarıyla korunur; iki cihazdaki veriler son güncelleme zamanına göre birleştirilir, veri kaybı önlenir.
- Not yazma, yer imi ekleme/silme ve okuma konumu değişiklikleri kısa bir gecikmeyle (debounce) otomatik olarak eşitlenir; panelden "Şimdi yedekle" ile elle de tetiklenebilir.
- Başka bir cihazda veya yeniden girişte Drive'daki yedek indirilip yerel verilerle birleştirilir; açık bir sayfa/sure rotası yoksa uygulama doğrudan son kalınan sayfayı açar.
- Google istemci kimliği `VITE_GOOGLE_CLIENT_ID` ortam değişkeni ile verilir (bkz. `.env.example`). Google Cloud Console'da OAuth 2.0 Web uygulaması oluşturup `https://defter.farukozdemir.com` ve yerel geliştirme adresini yetkili JavaScript kaynağı olarak ekleyin; yetkili yönlendirme adresi gerekmez. Değişken boşsa uygulama çalışmaya devam eder, panel yapılandırılmamış bilgisini gösterir.
- Erişim belirteci yalnızca sekme oturumu boyunca `sessionStorage` içinde tutulur; çıkışta Google jetonu iptal edilir ve yerel veriler silinmez. Ayrıntılar için `public/auth.html` sayfasına bakın.

## Okuma ve Gezinme

- Masaüstünde Mushaf sayfasının sağ/sol dış kenarlarında hover’da belirginleşen yarı saydam sayfa okları (RTL: sol ok sonraki, sağ ok önceki) ve klavye ok tuşu desteği
- Üst barda tıklanabilir `sayfa / 604` rozeti; açılan küçük popover’da sayfa numarası yazılıp `Enter` ile doğrudan o sayfaya atlanır
- Masaüstü üst barının ortasında kompakt “Hızlı Git” seçicisi (sure + ayet); katalog içindeki eski form kaldırılmıştır
- Mobil alt barında RTL yönü: solda `< Sonraki`, sağda `Önceki >`; üst barlarda mobilde katalog ve ek ses ikonu bulunmaz
- Mobil katalog çekmecesi alt navigasyon barının üzerinde konumlanır; alt bardaki Katalog düğmesiyle veya karartılmış alana dokunarak kapatılabilir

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
  db/database.ts         Dexie şeması (notlar, yer imleri, ayarlar, tombstone'lar, kelime/tefsir/ses önbellekleri)
  hooks/                 Splash, okuyucu ayarları, sayfa notları ve yer imleri
  audio/                 Hafız listesi, EveryAyah ses motoru (useQuranAudio), ses önbelleği, oynatıcı paneli
  cloud/                 Google OAuth, Drive appDataFolder yedeği, birleştirme motoru, yedek paneli
  knowledge/             Kelime sözlüğü ve tefsir veri yükleyici + IndexedDB önbellekleri
  verse/                 Ayet etkileşim paneli (kopyala, kelime sözlüğü, tefsir)
  lib/                   Kur'an veri yükleyici, Arapça yardımcıları, rota ayrıştırıcı, pano/dokunma yardımcıları
  notebook/              Çizgili defter, satır düzenleyici, biçimlendirme ayrıştırıcı, yer imi penceresi
  reader/                Mushaf sayfası, kesintisiz akış, katalog, süslemeler, sayfa/ayet gezinme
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
