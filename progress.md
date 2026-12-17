# Kur'an Defteri — İlerleme Günlüğü

> Mushaf & Çalışma Defteri PWA projesi
> Başlangıç: 2026-12-15

## Faz Durumu

| Faz | Kapsam | Durum |
| --- | --- | --- |
| Faz 1 | Kurulum, marka, Splash, PWA & SEO temeli | Tamamlandı |
| Faz 2 | Kur'an veri katmanı & Mushaf görünümü | Tamamlandı |
| Faz 3 | Çizgili defter & yer imleri (3.1 biçimlendirme dahil) | Tamamlandı |
| Faz 4 | Seslendirme & imleç takibi | Tamamlandı |
| Faz 5 | Google Auth & Drive senkronizasyonu | Tamamlandı |
| Faz 6 | 15 satırlık Mushaf düzeni, RTL sayfa yönü, defter iyileştirmeleri | Tamamlandı |
| Faz 7 | Arayüz sadeleştirme, tema, ayarlar menüsü ve mobil UX | Tamamlandı |
| Faz 8 | Ayet etkileşimi, tefsir, kelime sözlüğü ve PWA optimizasyonu | Tamamlandı |
| Faz 9 | Mushaf tipografisi ve satır içi kelime dizilimi | Tamamlandı |
| Faz 10 | Arayüz sadeleştirme, navigasyon ve kullanıcı etkileşimleri | Tamamlandı |
| Faz 11 | Tipografi, sure başlıkları ve Arapça hat düzeltmeleri | Tamamlandı |
| Faz 12 | Masaüstü yüzen oynatıcı ve mobil katalog / navigasyon düzeltmeleri | Tamamlandı |
| Faz 13 | Ayarlar menüsünde akıllı PWA kurulum önerisi kontrolü | Tamamlandı |
| Faz 14 | Görsel cila: Cüz rozeti, sure başlığı boşluğu ve 15. satır alt boşluğu | Tamamlandı |
| Faz 15 | Fâtiha ve Bakara sayfalarında 8 satırlı Mushaf düzeni ve tezhipli çerçeve | Tamamlandı |
| Faz 16 | 1. ve 2. sayfalarda Mushaf altı `SATIR ARASI MEAL` bloğu | Tamamlandı |
| Faz 17 | Masaüstü sabit kompakt player ve defter alt alanı düzenlemesi | Tamamlandı |
| Faz 18 | Ayet işlemleri paneli (4'lü aksiyon düzeni) ve PWA otomatik güncelleme | Tamamlandı |
| Faz 19 | Arayüz iyileştirme ve bug fix (meal başlığı, yatay mod titremesi, akış sayfa ayracı) | Tamamlandı |
| Faz 20 | Mobil oynatıcı tek merkezli Play/Pause ve kapatılabilir durum şeridi | Tamamlandı |
| Faz 21 | Mobil yatay mod optimizasyonu ve alt çubuğa entegre oynatıcı | Tamamlandı |
| Faz 22 | Mobil yatay alt bar 3 bölgeli hizalama ve kompakt player kapsülü | Tamamlandı |
| Faz 23 | Donanım entegrasyonları: Ekran açık tutma, Media Session ve kıble pusulası | Tamamlandı |
| Faz 24 | Cihazlar arası okuma devamlılığı ve "Okumaya Devam Et" bildirimi | Tamamlandı |
| Faz 26 | Yerel namaz vakitleri: AlAdhan API · Diyanet method=13, IndexedDB önbelleği ve canlı geri sayım | Tamamlandı |
| Faz 27 | Kıble Pusulası izin akışı ve cihazlar arası "Devam Et" bildirimi düzeltmesi | Tamamlandı |
| Faz 28 | Arayüz sadeleştirme, yer imi işaretleri ve namaz vakti düzenlemeleri | Tamamlandı |
| Faz 29 | Yer imi otomatik isimlendirme ve Fihrist'te satır içi yeniden adlandırma | Tamamlandı |
| Faz 30 | Besmele çerçeve taşması ve iOS PWA üst durum çubuğu uyumu | Tamamlandı |
| Faz 31 | Sure başlık kutusu ve Besmele hizalama düzeltmesi | Tamamlandı |
| Faz 32 | Koyu temada ayet ve kelime vurgu kontrastı düzeltmesi | Tamamlandı |
| Faz 33 | Standart Türk alfabesiyle sure adları ve akıllı arama normalizasyonu | Tamamlandı |
| Faz 34 | Mushaf ayet vurgusu kelime kutularında üst üste binme düzeltmesi | Tamamlandı |
| Faz 36 | Lafzatullah ve durak işaretleri renklendirmesi (Arapça shaping korunarak) | Tamamlandı |
| Faz 37 | Fihrist sadeleştirme ve namaz vakti cami kubbesi/minare ikonu | Tamamlandı |
| Faz 38 | Birleştirilmiş meal gruplama ve Media Session hayalet player temizliği | Tamamlandı |

## Mimari Kararlar

- **Uygulama kabuğu:** Vite 8 + React 19 + TypeScript (SPA). Vercel'de statik deploy ve ileride Tauri v2 ile masaüstü/mobil paketleme için sıfır sürtünmeli temel.
- **Stil:** Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide ikonları + projeye özel SVG süslemeler. Renk paleti: parşömen, zümrüt yeşili, altın ve mürekkep.
- **PWA:** `vite-plugin-pwa` 2 (Workbox `generateSW`), `registerType: 'autoUpdate'`, çevrimdışı uygulama kabuğu ve Google Fonts için çalışma zamanı önbelleği (`StaleWhileRevalidate` / `CacheFirst`). Manifest'te `any` ve `maskable` ikonlar ayrı tanımlandı.
- **Marka:** Açık Kur'an kitabı formunda özel SVG favicon (`scripts/icons/icon.svg`); `sharp` ile üretilen 16/32/180/192/512 PNG türevleri, 512 maskable ikon ve 1200×630 OG görseli. Üretim `npm run icons:generate` ile tekrarlanabilir.
- **Splash:** `useAppReady` en az 1,5 sn görünürlük, yazı tipleri için en fazla 2,2 sn bekleme ve 600 ms yumuşak kapanış uygular. Ortada animasyonlu açık Mushaf SVG'si, Arapça "وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا" ifadesi ve marka adı bulunur. `prefers-reduced-motion` desteği vardır.
- **Tipografi:** Playfair Display (başlıklar), Manrope (arayüz), Amiri Quran (Arapça), Caveat ve Architects Daughter (defter) Google Fonts üzerinden yüklenir; çevrimdışı için Workbox önbelleğine alınır.
- **Site adresi:** `https://defter.farukozdemir.com` kanonik adres olarak `site.config.json` içinde tutulur. `robots.txt` ve `sitemap.xml` bu dosyadan `npm run seo:generate` ile üretilir. Canonical/OG/JSON-LD (`index.html`), `public/auth.html` ve `public/llms*.txt` bağlantıları aynı adresi kullanır; PWA manifestinde `start_url` ve `scope` `/` değerindedir. Ortam değişkenleri için `.env.example` (`VITE_APP_URL`, `VITE_GOOGLE_CLIENT_ID`) eklenmiştir.
- **SEO/GEO:** `robots.txt`, `sitemap.xml` (ana sayfa + `auth.html` + 114 sure rotası = 116 URL), `llms.txt`, `llms-full.txt`, herkese açık `auth.html` gizlilik/veri dokümanı, JSON-LD `WebSite` + `WebApplication` ve sayfa kaynağında görünür doğal Türkçe `<article>` metni. Gizli metin/anahtar kelime doldurma tekniği kullanılmaz.
- **Vercel:** `vercel.json` uzantısız rotaları `/index.html` dosyasına yönlendirir; `sw.js` için yeniden doğrulama, temel güvenlik başlıkları ve manifest içerik tipi tanımlıdır.
- **Yerel veri (Faz 2+):** Dexie.js 4 / IndexedDB veritabanı `mushafnotes`; `notes` (`&[page+line]` benzersiz), `bookmarks`, `readingProgress` (`key: 'last'`) ve `settings` tabloları. Notlar, yer imleri ve okuma geçmişi yalnızca cihazda tutulur.
- **Kur'an verisi (Faz 2+):** `scripts/generate-quran-data.mjs` (`npm run quran:generate`) AlQuran Cloud'dan Tanzil Uthmani Arapça metni ve Diyanet İşleri mealini, Quran.com API v4'ten Türkçe sure adlarını çeker. 1 ve 9 dışındaki surelerin ilk ayetindeki besmele öneki temizlenir; besmele sure başlığında ayrı gösterilir. Çıktı: `public/quran/meta.json` (114 sure, 30 cüz, 60 hizb), `pages/001–604.json` ve `surahs/001–114.json` (toplam ~6,9 MB, tümü tek dosyaya gömülmeden parça parça yüklenir).
- **Önbellek:** `quran/meta.json` PWA ön-önbelleğine dahil; sayfa/sure JSON parçaları Workbox `CacheFirst` (`quran-text-chunks`, en fazla 800 girdi) ile ziyaret edildikçe çevrimdışına alınır.
- **Okuyucu rotaları:** `/oku` (kaldığı yerden devam), `/oku/sayfa/:page`, `/sure/:surah` (`?ayet=s:a` hedefi destekler). Sayfa/sure geçişleri `history.replaceState` ile URL'ye yansıtılır; `vercel.json` SPA rewrite tüm rotaları karşılar.
- **Okuyucu düzeni:** Üstte yapışkan ReaderHeader (katalog aç/kapa, ana sayfa, Mushaf/Akış mod anahtarı, Meal aç/kapa); solda masaüstünde daraltılabilir, mobilde çekmece şeklinde Sureler/Cüzler/Sayfalar sekmeli aranabilir katalog; altta yapışkan sayfa çevirme çubuğu (önceki/sonraki, cüz + sure bilgisi) ve klavye sol/sağ ok desteği.
- **Mushaf görünümü:** 604 sayfalık Mushaf bölünmesine göre kağıt dokulu tezhip çerçeveli sayfa, süslü sure banner'ı (besmele dahil), Arapça-Indic rakamlı gül ayet durakları, cüz/hizb geçiş işaretleri ve kenarda cüz gülü; her ayetin altında açılıp kapanabilen sağa hizalı Türkçe meal.
- **Kesintisiz akış:** Seçilen sureden başlayıp 114. sureye kadar sonsuz kaydırma (IntersectionObserver ile sonraki sure önceden yüklenir, önceki sure isteğe bağlı eklenir); görünür ayete göre aktif sure/sayfa ve okuma konumu güncellenir, hedef ayete yumuşak kaydırma + vurgulama yapılır.
- **Ayarlar & konum:** `settings` tablosunda `reader` kaydı olarak okuma modu ve meal görünürlüğü; `readingProgress` tablosunda son sayfa/sure/ayet debounce ile kaydedilir, `/oku` açılışında geri yüklenir.
- **Çizgili defter (Faz 3):** Masaüstünde okuyucunun sağında yapışkan yan panel (`21rem`, geniş ekranda `23rem`), mobilde `Mushaf` / `Defter` sekmesi. Her satır sabit `32px` yükseklikte tek satırlık input olarak düzenlenir; tıklanan satıra doğrudan odaklanır, Enter/ok tuşlarıyla satır geçişi yapılır, boş satırlar yalnızca dolu satırlar kaydedilerek otomatik yönetilir. Her satır için `450 ms` debounce + blur'da anlık kayıt (`saveNote`, `&[page+line]` benzersiz kaydı günceller, boşalan satırı siler); sayfa değişiminde bekleyen yazımlar `usePageNotes` tarafından boşaltılır. El yazısı fontu (`caveat` / `architects`) `settings.reader.notebookFont` içinde saklanır.
- **Satır içi biçimlendirme (Faz 3.1):** `src/notebook/formatting.ts` sözdizimini (`*kalın*`, `_italik_`, `~üstü çizili~`, `` `vurgu` ``, `==fosforlu==`) güvenli token'lara ayrıştırır; `RichText` React düğümleri üretir (`dangerouslySetInnerHTML` yok). Aktif satır ham metni input içinde gösterir; Ctrl/Cmd+B ve Ctrl/Cmd+I seçimi `toggleWrap` ile sarar/kaldırır. Blur sonrası biçimlenmiş görünüme geçilir; satır yüksekliği `32px` sabit kalır. Veritabanına ham metin yazılır.
- **Yer imleri (Faz 3):** `bookmarks` tablosuna ad, sayfa, sure, ayet anahtarı ve/veya defter satırı ile kaydedilir (`addBookmark`, `deleteBookmark`, `useBookmarks`). Ayetlerdeki ve defter satırlarındaki `BookmarkPlus` düğmesi `BookmarkDialog` ile özel ad ister. Katalogdaki "Yer İmi" sekmesinde aranabilir liste bulunur; tıklanan yer imi Mushaf modunda ilgili sayfaya gidip ayeti `scrollIntoView` + vurgu ile gösterir, Akış modunda `goToSurah` ile hedefe kaydırır, defter satırı hedefini sayfayı değiştirip satırı kaydırıp `notebook-line-flash` animasyonuyla vurgular (mobilde satır yer iminde Defter sekmesini açar).
- **Seslendirme (Faz 4):** `src/audio/reciters.ts` EveryAyah üzerinden 6 hafızı (Afâsî, Südeys, Husarî, Minşâvî, Abdülbasit, Düsrî) ayet bazlı `https://everyayah.com/data/{klasör}/{surah3}{ayah3}.mp3` URL'leriyle tanımlar; seçim `settings.reader.reciterId` olarak saklanır. `useQuranAudio` tek bir `HTMLAudioElement` yönetir: oynat/duraklat, önceki/sonraki ayet, ayet bitince `ended` ile sonraki ayete (sure sonunda sonraki sureye) otomatik geçiş, ilerleme/seek, 0.75×–1.5× hız, çevrimiçi/çevrimdışı dinleme ve nazik hata/bağlantı bildirimi. Ayet bazlı takip veri desteklediği ölçüde yapılır; kelime verisi yoktur.
- **Takip ve vurgulama (Faz 4):** Üst bardaki "Dinle" düğmesi sağ üstte `AudioPanel` açar (hafız seçimi, ayet etiketi, ilerleme çubuğu, takip ve hız kontrolleri, Esc ile kapatma). Çalan ayet `VerseView` üzerinde `data-playing` + `verse-playing` ile vurgulanır. "Takip" açıkken Mushaf modunda `pageForVerse` ile ilgili sayfaya geçilip ayet görünüme kaydırılır; akış modunda gerekiyorsa hedef sure yüklenir ve ayet yumuşakça kaydırılır. Bağlantı kesilince ses duraklatılır ve kullanıcıya bilgi verilir.
- **Bulut yedek (Faz 5):** Google Identity Services (OAuth 2.0, tarayıcı token modeli, `drive.appdata` + kimlik kapsamları) + Google Drive `appDataFolder`. Sunucu yok; yalnızca kullanıcının kendi Drive uygulama klasöründeki `mushafnotes-backup.json` dosyasına yedek yazılır. `VITE_GOOGLE_CLIENT_ID` boşsa özellik zarifçe devre dışı kalır ve panel yapılandırılmamış bilgisini gösterir.
- **Kimlik doğrulama ve oturum (Faz 5):** `src/cloud/googleAuth.ts` Google GIS betiğini istek üzerine yükler, token istemcisini kurar, kullanıcı bilgisini `userinfo` ile alır; erişim belirteci yalnızca sekme ömrü boyunca `sessionStorage` içinde tutulur. Çıkışta belirteç Google revoke uç noktasına iptal ettirilir ve yerel veriler korunur. Belirteç süresi dolduğunda kullanıcıya yeniden giriş yapması nazikçe bildirilir.
- **Drive dosya katmanı (Faz 5):** `src/cloud/drive.ts` `appDataFolder` içinde yedek dosyasını adıyla arar, yoksa oluşturur, medya indirme ve medya yükleme (`uploadType=media`) uçlarını kullanır; 401 yanıtını özel yetki hatasına çevirir.
- **Birleştirme ve silme (Faz 5):** `src/cloud/backup.ts` notları `[page+line]` güncelleme zamanına göre, yer imlerini `uid` ve zaman damgasına göre birleştirir; okuma konumunda daha yeni `updatedAt` kazanır. Dexie v2 şemasına eklenen `tombstones` tablosu silinen not ve yer imlerinin başka cihazda geri gelmesini engeller. Uzak birleştirme `notifyRemoteSync` ile açık defter/yer imi listelerini tazeler; `progressUpdated` ayrıntısı okuma konumunun gerçekten uzaktan geldiği durumu bildirir.
- **Otomatik eşitleme ve açılış (Faz 5):** `src/cloud/syncEngine.ts` yerel değişikliklerde 1,5 sn debounce ile arka plan eşitlemesi yapar, çevrimiçi olma ve sekme görünürlüğünde gecikmiş eşitlemeyi tetikler, aynı anda tek eşitleme çalıştırır. Okuma konumu yalnızca kullanıcı kaynaklı gezinmelerde kaydedilir; böylece eski bir cihazın açılması diğer cihazdaki daha yeni konumu ezmez. Açık bir sayfa/sure rotası yoksa (`/oku`) uzaktan gelen yeni konum uygulanır ve son kalınan sayfa açılır.
- **Bulut arayüzü (Faz 5):** Üst bara eklenen "Yedek" düğmesi `CloudPanel` panelini açar: Google ile giriş, hesap adı/e-posta, eşitleme durumu, son yedek zamanı, "Şimdi yedekle", çıkış, çevrimdışı uyarısı ve gizlilik bağlantısı. Panel mobilde ekrana sığar; Google yapılandırılmamışsa açıklayıcı bilgi verir.
- **15 satırlık Mushaf düzeni (Faz 6):** `scripts/generate-quran-data.mjs` her sayfa için Quran.com API v4 `verses/by_page` (`words=true`, `word_fields=text_uthmani`) çağrısından `line_number` verisini çeker; sayfa JSON'larına 15 satırlık `l` alanı (kelime/bölünmüş ayet sonu gülü token'ları) eklenir. `MushafLines` 15 eşit satırlı grid kurar, sure başlangıçlarında ayrılan boş satır yuvalarına süslü sure başlığı+besmeleyi yerleştirir, cüz/hizb geçişlerini kenar işaretleriyle gösterir; ayetler aynı satırda yan yana akar. `MushafPage` 15 satırlı görünümü kullanır, meal isteğe bağlı olarak sayfanın altında ayet listesi olarak kalır; eski akış görünümü `VerseView` ile `Akış` modunda ve eski veri yedeğinde korunur.
- **Ayraç, gül ve sayfa numarası düzeltmeleri (Faz 6):** `AyahRose` SVG metni `text-anchor="middle"` + `dominant-baseline="central"` ile 1/2/3 haneli ayet numaralarına göre ölçeklenir; `PageControls` sayfa göstergesi tek font ailesi/kalınlık ve `tabular-nums` kullanır. `ScrollReader` sayfa geçişlerinde tam genişlikte `PageDivider` (`✦ N. Sayfa ✦`) gösterir.
- **RTL sayfa yönü (Faz 6):** Alt barda sol buton `Sonraki` (bir sonraki sayfa), sağ buton `Önceki` olacak şekilde düzeltildi; başlıklar ve klavye sol/sağ ok davranışı aynı yönle uyumludur. Mobilde `ReaderApp` dokunma hareketleriyle soldan sağa kaydırma sonraki sayfaya, sağdan sola kaydırma önceki sayfaya geçirir (form alanları/butonlar hariç).
- **Defter split-pane ve Enter (Faz 6):** Masaüstünde defter sınırındaki tutamaç sürüklenerek veya ok tuşlarıyla genişlik ayarlanır (`280–640px`), genişlik `localStorage`'da saklanır. Defterde Enter imlecin sağındaki metni kesip yeni satıra taşır; alt satırlardaki notlar tek tek korunarak birer satır aşağı kaydırılır. Bu işlem `usePageNotes.replaceNotes` ve Dexie `replacePageNotes` ile sayfa notlarını tek işlemde günceller, silinen satırlar için tombstone yazar; yeni satır odakta imleç başa konumlanır.
- **PWA doğrudan açılış (Faz 7):** Manifest `start_url` değeri `/oku` yapıldı; standalone modda kök `/` adresi de doğrudan okuyucuya düşer. Splash sonrası son kalınan sayfa veya 1. sayfa açılır; tarayıcıdaki `/` tanıtım sayfası SEO içeriği için korunur.
- **Sadeleşen okuyucu kabuğu (Faz 7):** Üst bardaki Home düğmesi kaldırıldı; başlık tek yerde kesilmeden gösterilir, alt bar artık sure adını tekrarlamaz. Sol katalog başlığındaki ekstra `X` kaldırıldı; aynı katalog düğmesi aç/kapat yapar. Masaüstü katalog `sticky` ve bağımsız kaydırma alanına sahiptir; katalog içine sure seçimi + ayet numarasıyla doğrudan ayete giden `CatalogQuickJump` eklendi.
- **Ayarlar ve tema (Faz 7):** Hafız seçimi, defter fontu, meal görünürlüğü, tilavet takibi ve bulut yedekleme durumu tek `SettingsPanel` çekmecesinde toplandı. `useReaderSettings` içine `theme` (`light` / `dark` / `auto`) ve `followEnabled` (varsayılan açık) eklendi; `useTheme` kök `data-theme` özniteliğini, `color-scheme` ve tarayıcı `theme-color` değerini yönetir. Otomatik tema sistem tercihini ve akşam/gündüz saatini (19:00–06:00) birlikte dikkate alır. Koyu tema CSS değişkenleriyle Mushaf, defter, katalog, ayarlar ve oynatıcı yüzeylerini kapsar.
- **Kompakt oynatıcı ve navigasyon sıfırlama (Faz 7):** `AudioPanel` yüzen karttan başlık altındaki ince şeride dönüştürüldü; hafız seçimi ve takip düğmesi panelden kaldırılıp ayarlara taşındı. `useQuranAudio.reset()` ile kullanıcı sayfa/sure/ayet değiştirdiğinde ses belleği temizlenir; Play her seferinde görüntülenen sayfanın/surenin ilk ayetinden başlar. Takip tercihi `settings.followEnabled` üzerinden yönetilir.
- **Mobil alt bar ve yatay immersive mod (Faz 7):** Mobilde katalog, önceki/sonraki sayfa, play/duraklat ve Mushaf/Defter geçişi tek `MobileBottomBar` alt barında toplandı; eski üst sekmeler ve mobil sayfa kontrol çubuğu kaldırıldı. `(orientation: landscape) and (max-height: 540px)` koşulunda üst/alt barlar 36px olur, dokununca görünür, kaydırınca gizlenir; `--reader-header-h` ve `--mobile-bar-h` değişkenleri düzeni yönetir.
- **Ayet etkileşim paneli (Faz 8):** `src/verse/VerseActionSheet.tsx` ayet altından mobilde bottom sheet, masaüstünde ortalanmış modal olarak açılır; `src/lib/useVerseTap.ts` tıklama, sağ tık ve 500 ms dokunmatik uzun basmayı yönetir (metin seçimi ve iç buton tıklamaları hariç). Panelde Kopyala, Kelime Sözlüğü ve Tefsir aksiyonları bulunur; Kopyala Arapça metin + Türkçe meal + `Sure Adı, Sure:Ayet` referansını panoya yazar (`src/lib/clipboard.ts`, pano API'si yoksa `execCommand` yedeği) ve "Kopyalandı" bildirimi gösterir. Uzun basmadan sonra parmak kalkarken oluşan backdrop tıklaması, panel açılış zamanına göre yutulur.
- **Kelime sözlüğü (Faz 8):** `src/knowledge/verseWords.ts` Quran.com API v4 `verses/by_key` (`words=true`, `language=tr`, `text_uthmani/transliteration/location`) ile kelimeleri, Quranpedia `/v1/ayah/{surah}/{ayah}/morphology` (Quranic Arabic Corpus) ile kökleri paralel çeker; sonuç Dexie v3 `verseWords` tablosunda (kök yüklemesi başarısızsa `rootsLoaded` ile sonraki çevrimiçi açılışta yeniden denenir) saklanır. Çevrimdışıyken önbellek varsa okunur, yoksa nazik bilgi verilir.
- **Tefsir (Faz 8):** `src/knowledge/tafsir.ts` Türkçe Muhtasar Tefsir için Iqra API `tafsirs/tr.mukhtasar/surahs/{surah}` uç noktasını kullanır; HTML parçaları `DOMParser` ile güvenli düz metne çevrilir, pasajlar ayet aralığına göre eşlenir ve sure bazında Dexie v3 `tafsirs` tablosuna önbelleklenir. Tefsir paneli kaynak/aralık/önbellek bilgisini ve tekrar dene aksiyonunu gösterir.
- **PWA ve çevrimdışı dayanıklılık (Faz 8):** Dexie v3 şemasına `verseWords`, `tafsirs` ve `audioClips` eklendi. Workbox çalışma zamanı önbellekleri `quran-audio-clips` (EveryAyah MP3, `CacheFirst` + `rangeRequests`), `quran-com-api`, `quranpedia-api` ve `iqra-tafsir-api` (`NetworkFirst`) ile genişletildi. `useQuranAudio` dinlenen ayet sesini `audioClips` IndexedDB tablosuna Blob olarak kaydeder (en fazla 200 klip, en eski kayıtlar temizlenir) ve blob URL üzerinden çevrimdışı tekrar oynatır; `reset`, reciter değişimi ve yeni ayet geçişlerinde eski blob URL'ler serbest bırakılır. Komşu Mushaf sayfası ön yüklemesi çevrimdışıyken atlanır. Manifestte `display: standalone`, `orientation: any`, `start_url: /oku` ve `any`/`maskable` ikon setleri doğrulandı.
- **Mushaf tipografisi ve kelime dizilimi (Faz 9):** `MushafLines` satırları artık kelimeleri sayfa genişliğine yayan `text-align-last: justify` / flex düzeninden çıkarıldı; her satır tek bir doğal RTL Arapça metin akışı (`mushaf-line-inner`) olarak kelimeler arasında normal boşlukla, ortalı ve akıcı blok halinde render edilir. Punto masaüstünde `clamp(1.65rem, 2.2vw, 2.15rem)`, mobilde `clamp(1.45rem, 5.2vw, 1.85rem)`; `line-height: 2.1` ve satır yüksekliği bu puntoya göre hesaplanır. Uzun satırlar taşmasın diye `useLayoutEffect` + `ResizeObserver` ile sayfa başına tek `--mushaf-fit` ölçeği hesaplanır; ölçüm yalnızca genişlik değişiminde ve `requestAnimationFrame` ile ResizeObserver döngüsü dışına ertelenerek yapılır, font yüklendikçe yeniden ölçülür. Fatiha (1) ve Bakara başı (2) sayfaları çift çizgili köşe süslemeli `mushaf-special-frame` içinde, kalın/dolgun punktolu ve ortalı gösterilir; koyu tema karşılığı eklendi. 15 satırlık ızgara korunur, sayfa yüksekliği satır içeriklerine göre büyür.

- **Tipografi, sure banner ve Arapça hat düzeltmeleri (Faz 11):** `SurahBanner` kutusu `surah-banner-content` dikey flex akışına alındı; Arapça sure adı `clamp(1.75rem, 3.4vw, 2.25rem)`, Besmele `clamp(1.75rem, 2.6vw, 2.15rem)` ve `line-height` 1.9/2 ile Türkçe alt başlıkla çakışma engellendi; kutu içi dikey boşluklar artırıldı ve her iki kenara geleneksel geometrik `surah-banner-ornament` SVG motifleri yerleştirildi. 15 satırlı Mushaf içindeki `MushafSurahHeading` başlığı `min-h-full`, daha büyük Arapça/Besmele puntosu ve yan süs motifleriyle güncellendi; alt başlık `Meryem Sûresi · 19` biçiminde düzgün satır aralığıyla gösterilir. Mobilde `.mushaf-lines-grid` için `--mushaf-line-height: 2.25` değişkeni kullanıldı (grid satır yüksekliği, metin ve iç satır birlikte); `AyahRose` içindeki ayet numaraları koyu zümrüt (`#123f2e`) dolgu ve daha büyük punto ile yüksek kontrastlı hale getirildi. Üst bar alt başlığından `· 604 sayfa` kaldırıldı (`16. Cüz`), sol katalogdaki `Kur'an Kataloğu` başlık satırı tamamen silindi; panel doğrudan sekmelerle başlar.
- **Akıllı PWA kurulum önerisi (Faz 13):** `src/pwa/installPrompt.ts` uygulama başlangıcında (`main.tsx`) `beforeinstallprompt` ve `appinstalled` olaylarını dinler; `display-mode: standalone` / iOS `navigator.standalone` algısıyla kurulu modda öneriyi kesinlikle gizler. `appinstalled` olayında ve `pwa_installed` localStorage bayrağında öneri anında kaldırılır; `navigator.getInstalledRelatedApps()` sonucu boş değilse `pwa_installed` işaretlenir. `PwaInstallCard` yalnızca `beforeinstallprompt` yakalanmış Chromium/Android cihazlarda "Uygulamayı Cihaza Yükle" butonunu, yalnızca iOS cihazlarda ise "Paylaş (↑) > Ana Ekrana Ekle" yönergesini ve `pwa_install_dismissed` ile kalıcı gizleyen "Kapat / Bir daha gösterme" seçeneğini gösterir; ayarlar menüsü her açıldığında durum yeniden doğrulanır.
- **Masaüstü yüzen oynatıcı ve mobil katalog düzeltmeleri (Faz 12):** `AudioPanel` başlık altındaki akış içi şeritten çıkarılıp `fixed` konumlu, kapatılabilir kompakt karta dönüştürüldü; masaüstünde ekranın sağ alt köşesinde (`right/bottom: 20px`, 464px genişlik) durur ve Mushaf/Defter içeriğini aşağı itmez, mobilde alt barın üzerinde konumlanır. Mobilde (`<768px`) üst bardaki katalog düğmesi ve ses düğmesi gizlendi; ses kontrolü alt bardaki merkezi Play/Pause ile açılan ince mini-bar üzerinden yürür. Mobil katalog çekmecesi `bottom: calc(var(--mobile-bar-h) + env(safe-area-inset-bottom) + 1px)` ile alt navigasyon barının tam üzerinde açılır; alt bardaki Katalog düğmesi, karartılmış alan ve sure/seçim sonrası otomatik kapatma çalışır.
- **Görsel cila (Faz 14):** Juz başlangıçlarında gösterilen `JuzRose` rozeti sayfa dışındaki negatif konumdan çıkarılıp `mushaf-page-meta` başlık satırının soluna, tezhip çerçevesi içine alındı (mobilde kompakt `Cüz` etiketi korunur); sol kenar gezinme okuyla çakışma giderildi. `SurahBanner` içindeki Arapça sure adı ile Türkçe alt başlık arasına ek `6px` boşluk eklendi (`surah-banner-arabic` alt marjı ve `MushafSurahHeading` alt başlık üst boşluğu). Mushaf sayfasının alt dolgusu mobilde `36px`, masaüstünde `44px` olacak şekilde `12px` artırıldı.
- **Fâtiha ve Bakara özel Mushaf görünümü (Faz 15):** `page === 1 || page === 2` koşulu `specialPage` olarak tanımlandı; bu sayfalarda Mushaf modunda Türkçe meal bölümü (`Sayfa meali` / `article` kartları) render edilmez, meal yalnızca Akış modunda görünür. `MushafLines` özel sayfalarda 15 yerine 8 satırlı ızgara kullanır (`--mushaf-row-count`), böylece Fâtiha (1 sure başlığı + 7 satır) ve Bakara başı (2 satırlık başlık + 6 satır) klasik 7-8 satır mizanpajına oturur. Metin süslü çift/kesikli çizgili tezhipli iç çerçeve (`mushaf-special-frame`) içinde ortalı ve dolgun (`clamp(1.95rem, 2.4vw, 2.3rem)`, mobil `1.95rem` üst sınır) puntoyla, ayetler yan yana akar ve altın ayet gülleri korunur; koyu tema çerçeve gölgesi güncellendi.
- **Masaüstü sabit player ve defter alt alanı (Faz 17):** Üst bardaki `Dinle` düğmesi ve masaüstüne özel açılır-kapanır yüzen oynatıcı mantığı kaldırıldı. `NotebookPanel` dikey flex sütununda başlık `shrink-0`, çizgili satırlar `flex-1 overflow-y-auto`, en altta `shrink-0` olarak defter genişliğini paylaşan `AudioPanel variant="docked"` sabit barı yer alır; defter altındaki biçimlendirme yardım metni silinip Ayarlar menüsündeki `?` ipucu (`<details>`) içine taşındı. Kompakt `AudioPanel` hafız adını ve zaman çubuğunu kaldırdı; ortadaki Play/Pause düğmesini saran SVG dairesel ilerleme halkası (`stroke-dashoffset`), önceki/sonraki ayet düğmeleri, `Hazır · sure:ayet` / `Sûre Adı · sure:ayet` etiketi ve kompakt hız seçici (`1×`) sunar; kapatma (`X`) düğmesi ve range slider yoktur. Mobilde alt bar Play/Pause ile açılan yüzen mini-bar aynı kompakt tasarımla (`variant="floating"`) korunur.
- **Ayet işlemleri paneli ve yer imi taşıma (Faz 18):** Satır arası meal kartlarından ve `VerseView` ayet satırlarından tekil yer imi (`BookmarkPlus`) düğmeleri kaldırıldı; defter satırı yer imi ikonu korundu. `VerseActionSheet` aksiyonları tek satırlık `grid-cols-4` düzenine geçirildi: İşaret, Kopyala, Sözlük, Tefsir (açıklama alt metinleri kaldırıldı). İşaret aksiyonu `BookmarkDialog` penceresini panelin üzerinde açar; aynı ayet için mevcut yer imi varsa adı önceden doldurularak “Yer İmi Düzenle” başlığıyla güncellenir (`updateBookmark`, tek kayıt korunur, `updatedAt` yedek birleştirmesine yansır). Panel butonu mevcut yer imi durumuna göre dolu ikon ve `aria-pressed` gösterir.
- **PWA otomatik güncelleme (Faz 18):** `vite.config.ts` Workbox ayarlarına `skipWaiting: true`, `clientsClaim: true` ve `index.html` için `NetworkFirst` (`app-index-html`) eklendi; `registerType: 'autoUpdate'` korundu. `src/pwa/serviceWorker.ts` uygulama açılışında, `load`, `focus` ve `visibilitychange` (görünür sekme) olaylarında `registration.update()` çağırır; ilk kurulumda bulunmayan kontrolcü için gereksiz yenilemeyi önleyip `controllerchange` sonrası yeni sürüme otomatik geçer ve IndexedDB verilerine dokunmaz. `vercel.json` içinde `/`, `/index.html`, `/sw.js` ve `/registerSW.js` için `Cache-Control: no-cache, no-store, must-revalidate` tanımlandı.
- **1. ve 2. sayfa alt meal bloğu (Faz 16):** `MushafPage` içindeki `SATIR ARASI MEAL` bölümünün koşulundan `!specialPage` kısıtı kaldırıldı; `hasLines && showMeal` koşuluyla 1. ve 2. sayfalarda da süslü `mushaf-special-frame` çerçevesinin hemen altında 3–604. sayfalarla aynı meal listesi (ayraç, başlık, `s:n` rozetleri, yer imi düğmeleri ve tıklama etkileşimi) gösterilir. Ayarlardan meal kapatıldığında tüm sayfalarda gizlenir; 8 satırlı özel Mushaf çerçevesi değişmeden korunur.
- **Arayüz iyileştirme ve bug fix (Faz 19):** `Mushaf` modunda sayfa çerçevesi altındaki meal bölümünün `Satır Arası Meal` başlığı kaldırıldı; yalnızca üst ince ayraç çizgisi ve meal maddeleri korunur. Yatay kısa ekran (`orientation: landscape` ve `max-height: 540px`) modunda kaydırmaya bağlı üst/alt bar gizleme ve dokunma/zamanlayıcı mantığı (`chrome-hidden`, `setTimeout`, `scroll` dinleyicisi) tamamen kaldırıldı; barlar `40px` (`2.5rem`) yüksekliğinde sabit, tek satır ve hareketsizdir. `Akış` modunda yeni bir sure yeni bir sayfada başlıyorsa `PageDivider` (`N. Sayfa`) artık sure başlık kartından önce render edilir; sure içi sayfa geçişleri aynı kalır ve ilk ayet için ayraç tekrarlanmaz.
- **Mobil tek merkezli oynatıcı ve durum şeridi (Faz 20):** Mobil alt navigasyon barının ortasındaki ana dairesel buton artık tek Play/Pause kontrolüdür: ses çalmıyorken `Play`, çalarken `Pause` ikonu ve dışında `AudioPanel` ile aynı `stroke-dashoffset` mantığıyla ilerleyen SVG dairesel ilerleme halkası gösterilir; yüklenirken spinner korunur. Alt bar üzerindeki `AudioPanel variant="floating"` ince şeridinden ikinci dairesel Play/Pause kaldırıldı; şerit yalnızca önceki/sonraki ayet (`SkipBack`/`SkipForward`), aktif ayet etiketi (`Sure · sure:ayet`), hız seçici (`1×`) ve en sağda `×` (`Durdur ve kapat`) içerir. `×` veya şeridi aşağı doğru sürükleme (`touchstart`/`touchend`, `touch-action: pan-x`) `useQuranAudio.reset()` ile sesi tamamen durdurur, `currentVerseKey` vurgusunu temizler, şeridi kapatır ve sayfa/sure değişimlerinde de aynı kapatma davranışı uygulanır. Şerit açıkken mobil `<main>` alt dolgusu `calc(var(--mobile-bar-h) + env(safe-area-inset-bottom) + 4.5rem)` ile dinamik artırılır; yatay kompakt modda dairesel halka gizlenip merkez buton `1.75rem` boyutuna uyarlanır.
- **Mobil yatay mod ve entegre oynatıcı (Faz 21):** Mobil/tablet kontrol ayrımı yalnızca genişliğe bağlı kalmadan `(max-width: 767px), (max-height: 540px), (pointer: coarse)` sorgusuyla `is-mobile-controls` sınıfına bağlandı; bu sınıfta üst bardaki katalog düğmesi, mod etiketleri, hızlı git ve masaüstü kenar okları gizlenir, mobil alt bar/çekmece/üst şerit zorunlu kılınır ve geniş dokunmatik ekranlar da masaüstü düzenine düşmez. `PageJumpBadge` butonu `whitespace-nowrap shrink-0` ve `reader-page-badge` sınıfıyla tek satırda tutuldu; kompakt yatay CSS'inde yalnızca kare ikon butonlarına uygulanan `1.75rem` genişlik kısıtı sayfa rozetini kapsamıyor. Mobil/tablet yatay mod (`orientation: landscape` + `max-height: 540px` veya `pointer: coarse` ve en fazla `1024px`) algılandığında yüzen `AudioPanel` render edilmez; `MobileBottomBar` yatay entegre düzenine geçer: sol uçta `Katalog`, ortada sayfa ve ses kontrolleri (`Sonraki`, önceki ayet, ilerleme halkalı Play/Pause, sonraki ayet, ayet etiketi, hız seçici, `×` durdur, `Önceki`), sağ uçta `Defter`. Kompakt yatay CSS'inde tüm SVG'leri gizleyen kural kaldırılıp yalnızca oynatma ikonu ve ilerleme halkası boyutlandırıldı; dikey↔yatay geçişte `audioOpen` durumu korunduğu için yataydan dikeye dönünce kapatılabilir üst şerit kendiliğinden geri gelir.
- **Mobil yatay alt bar hizalaması (Faz 22):** Mobil yatay (`is-landscape-player`) alt barı `justify-between` ile 3 ana gruba ayrıldı: solda `Katalog` ve `< Sonraki`, ortada tek bir yuvarlak kapsül (`gap-2`, `px-3 py-1`, `rounded-full`) içinde `|<` · Play/Pause · `>|` · ayet etiketi · hız seçici · `×`, sağda `Önceki >` ve `Defter`. Oyuncu kontrolleri arasındaki geniş boşluk kaldırılıp kompakt modülde toplandı; `×` (`Durdur ve kapat`) yalnızca ses oturumu aktifken (`audioOpen`/çalma/yükleme) görünür. Kompakt yatay CSS'inde kapsülün dikey dolgusu sıfırlanarak 40px bar içine taşmadan sığması sağlandı.
- **Ekran açık tutma (Faz 23):** `src/hooks/useWakeLock.ts` `navigator.wakeLock.request('screen')` ile okuma sırasında ekranın kapanmasını engeller; sekme gizlendiğinde (`visibilitychange`) kilidi bırakır, ön plana dönünce yeniden talep eder. `ReaderSettings.wakeLockEnabled` varsayılan olarak açıktır ve Ayarlar menüsündeki **“Okurken Ekranı Açık Tut”** anahtarıyla yönetilir; APIsiz ortamlarda sessizce devre dışı kalır.
- **Media Session ve tek `<audio>` (Faz 23):** `useQuranAudio` tek `HTMLAudioElement` örneğini koruyarak ayet geçişlerinde yalnızca `src` değerini günceller; `navigator.mediaSession` metadata'sında sure adı + ayet numarası (`Meryem · 19:1` biçiminde başlık), hafız adı ve 192/512 uygulama ikonları bulunur. Kilit ekranı `play`, `pause`, `previoustrack` ve `nexttrack` aksiyonları mevcut oynatıcı fonksiyonlarına bağlanır; `playbackState` çalma durumuyla ve `reset`/kapatmada metadata temizliğiyle eşlenir.
- **Kıble pusulası (Faz 23):** `src/lib/qibla.ts` Kâbe koordinatlarına (`21.4225, 39.8262`) göre büyük daire kerterizini, yaklaşık mesafeyi ve 8 yönlü Türkçe yön tarifini hesaplar. `src/reader/QiblaCompass.tsx` modalı Ayarlar ve Fihrist/katalog menüsünden açılır; `navigator.geolocation` ile konumu alır, `deviceorientationabsolute` (ve iOS Safari'de `DeviceOrientationEvent.requestPermission()` buton akışıyla `deviceorientation`) olaylarını dinleyerek canlı dönen pusula ibresini çizer. Sensörsüz masaüstü cihazlarda dial gizlenir ve yalnızca Kıble açısı, yön tarifi ve mesafe gösterilir.
- **Sadeleşen gezinme ve hızlı erişim (Faz 10):** Katalog başlığı altındaki `114 sure · 30 cüz · 604 sayfa` alt başlığı kaldırıldı; katalog içindeki `AYETE HIZLI GİT` formu kaldırılıp masaüstü üst barının ortasına kompakt `HeaderQuickJump` (sure seçimi + ayet no + Git, `Enter` desteği) yerleştirildi. Üst barda aktif sayfayı gösteren tıklanabilir `PageJumpBadge` (`77 / 604`) eklendi; açılan küçük popover’da sayfa numarası yazılıp `Enter` ile doğrudan o sayfaya atlanır, dışarı tıklama/Esc ile kapanır. Masaüstü altındaki büyük `PageControls` barı (`77 / 604` ve `4. CÜZ · ← SONRAKİ · ÖNCEKİ →` statik alanı) tamamen kaldırıldı; yerine Mushaf sayfası kenarlarında yapışkan konumlanan, hover/odakta belirginleşen yarı saydam `MushafEdgeNav` okları getirildi (RTL: sol `<` sonraki sayfa, sağ `>` önceki sayfa) ve klavye ok tuşları korundu. Üst barda sol katalog düğmesi ile hızlı git seçicisi grid kolonlarına ayrılarak açık/kapalı katalog durumunda kayma/örtüşme engellendi. Mobil alt bardaki yön hatası düzeltildi: solda `< Sonraki`, sağda `Önceki >`. Katalogdaki yer imi silme işlemi artık doğrudan silmek yerine satır içi “Bu yer imini silmek istediğinize emin misiniz?” onayı ve `Sil / Vazgeç` düğmeleri gösterir; onaylanınca IndexedDB ve bulut senkronizasyonundan silinir. `PageControls.tsx` ve `CatalogQuickJump.tsx` kaldırıldı, README güncellendi.
- **Cihaz kimliği ve `lastRead` (Faz 24):** `src/lib/lastRead.ts` her tarayıcı/cihaz için `localStorage` içinde benzersiz `mushafnotes.deviceId` ve otomatik okunabilir `Masaüstü` / `Mobil` etiketini (`mushafnotes.deviceLabel`) üretir; reddedilen bildirim damgası `mushafnotes.lastRead.dismissedUpdatedAt` anahtarında saklanır. Dexie v4 şemasına `lastRead` tablosu eklendi; sayfa veya ayet değişimlerinde 450 ms debounce ile `saveLastRead` hem yerel IndexedDB’ye hem Google Drive yedek dosyasına `lastRead: { page, surahId, surahName, ayahNumber, updatedAt, deviceId, deviceLabel }` yapısını yazar. Eski `readingProgress` alanı geriye dönük uyumluluk için güncellenmeye devam eder.
- **Drive `lastRead` kontrolü ve “Okumaya Devam Et” bildirimi (Faz 24):** `syncEngine.ts` içindeki `checkRemoteLastRead()` uygulama açılışında, `visibilitychange` (sekme görünür olduğunda) ve `window.focus` olaylarında Drive yedeğini arka planda sessizce okuyup uzak `lastRead` kaydını yayınlar; normal eşitleme de indirilen uzak kaydı bildirir. `mergeBackups` Drive dosyasında en yeni `lastRead`’i korur, ancak `applyMergedBackup` uzak konumu yerel `lastRead`/`readingProgress` üzerine yazmaz; böylece Faz 5’teki zorla sayfa yönlendirmesi kaldırılmıştır. `ContinueReadingBanner` yalnızca kayıt farklı `deviceId`’ye aitse, `remote.updatedAt > local.updatedAt` ise ve mevcut sayfa/ayetten farklıysa üst-orta bölümde zarif, kapatılabilir kart gösterir (`Diğer cihazda kaldığınız yer: Kıyâmet 75:1 (Sayfa 577)`). **Devam Et** hedef sayfa ve ayete kaydırıp vurgular, yerel `lastRead` bilgisini cihaz kimliğiyle ve saat kaymasına karşı `max(now, remote.updatedAt + 1)` zaman damgasıyla günceller; `×` bildirimi kapatır ve bu `updatedAt` damgasını reddedildi olarak işaretleyerek aynı önerinin tekrar gösterilmesini engeller.
- **Yerel namaz vakitleri veri katmanı (Faz 26):** `src/prayer/prayerTimes.ts` AlAdhan REST API `GET https://api.aladhan.com/v1/calendar/{YYYY}/{MM}?latitude={lat}&longitude={lon}&method=13` (Diyanet usulü) isteğiyle aylık vakitleri ve Hicri tarih bilgisini çeker; yanıt `Fajr/Imsak`, `Sunrise`, `Dhuhr`, `Asr`, `Maghrib`, `Isha` alanlarından `İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı` olarak normalize edilir. Dexie v5 şemasına eklenen `prayerTimes` (`&key, updatedAt`) tablosu `${YYYY-MM}:${lat}:${lon}` anahtarıyla ay bazlı önbellek tutar; aynı ay içinde kayıtlı konumla açılış doğrudan IndexedDB'den okunur ve API'ye istek atılmaz. `navigator.geolocation.getCurrentPosition` `enableHighAccuracy: false` ile çağrılır; BigDataCloud `reverse-geocode-client` (`localityLanguage=tr`) uç noktasından ilçe/şehir adı çıkarılır ve konum `localStorage` (`mushafnotes.prayerLocation`) içinde saklanır. GPS izni verilmezse 81 Türkiye ili + dünya şehirlerinden oluşan manuel seçim listesi kullanılabilir; aktif vakit, sıradaki vakit, Türkiye saat dilimi farkındalıklı zaman damgaları, Hicri tarih etiketi ve canlı geri sayım hesaplanır.
- **Namaz vakitleri arayüzü (Faz 26):** `PrayerTimesProvider` tüm okuyucuyu sarmalar; saniyelik geri sayım yalnızca `PrayerTimeIndicator` ve `PrayerTimesModal` tüketicilerini yeniler. Üst barda sade kapsül `İkindi · 01:24` biçiminde sıradaki vakit ve kalan süreyi gösterir (mobilde ve kompakt yatayda yalnızca ikon, `reader-prayer-chip`), tıklanınca `Namaz Vakitleri` modalı açılır. Modalda seçili konum adı, Hicri tarih, yeşil öne çıkan sıradaki vakit/kalan süre kartı, altı vaktin listesi (aktif vakit vurgusu ve `Aktif`/`Sıradaki` rozetleri), canlı `SS:DD:SS` geri sayımı, `Konumumu Kullan` düğmesi, gruplu şehir seçimi ve tek tıkla `Kıble Pusulası` geçiş düğmesi bulunur. Ayarlar ve Fihrist/katalogdaki Kıble satırına da komşu `Namaz Vakitleri` kısayolu eklendi.
- **Kıble Pusulası izin akışı (Faz 27):** `QiblaCompass` açılışta `navigator.geolocation` isteğini otomatik çağırmaz; konum izni henüz verilmediyse ortada belirgin **“Konum ve Pusula İzni Ver”** düğmesi gösterir. Tek tıklamada (`onClick` senkron çağrı zinciri) önce `getCurrentPosition({ enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 })`, ardından `DeviceOrientationEvent.requestPermission` mevcutsa iOS yön sensörü izin isteği çağrılır. Konum izni kalıcı engellendiğinde (`err.code === 1`) modalın altında Türkiye (81 il) / Dünya şehirlerini içeren **Türkiye / Dünya Şehir Seçici** açılır; seçilen şehrin koordinatlarıyla Kıble açısı, yön tarifi ve mesafe hesaplanır.
- **Cihazlar arası “Okumaya Devam Et” sağlamlaştırması (Faz 27):** `lastRead.updatedAt` yalnızca kullanıcı oturumda aktif olarak sayfa/ayet değiştirdiğinde yazılır; ilk açılışta `userNavigatedRef`/`progressDirtyRef` ve Mushaf sayfa verisi eşleşmesi korunarak mevcut açık sayfanın `Date.now()` ile ezilmesi engellenir. `ScrollReader` programatik ilk kaydırma/smooth scroll olaylarını kullanıcı niyeti algısıyla ayırarak başlangıç `updatedAt` değerini korur. Drive `lastRead` kontrolü uygulama açılışı, `visibilitychange` ve 30 saniyelik hafif zamanlayıcıyla sürer; farklı `deviceId`, farklı sayfa veya ayet ve `×` ile reddedilmemiş `updatedAt` koşulunda `ContinueReadingBanner` gösterilir. Bulut panelindeki **“Şimdi Eşitle”** düğmesi eşitleme sonrası Drive’daki diğer cihaz konumunu da kontrol edip farklıysa bildirimi tetikler.
- **Arayüz sadeleştirme, yer imi işaretleri ve namaz vakti düzenlemeleri (Faz 28):** `ReaderApp` yer imli ayet anahtarlarını (`bookmarkedVerseKeys`) ve defter satırlarını türetip `MushafPage`, `MushafLines`, `ScrollReader` ve `NotebookPanel` bileşenlerine geçirir. Yer imli ayetlerin Mushaf satırlarında `AyahRose` yanında, sayfa altı meal listesinde ve `VerseView` akış/meal görünümünde `Bookmark` ikonu `text-red-600 fill-red-600` sınıflarıyla gösterilir; yer imi kaldırılınca kaybolur. `PrayerTimesModal` aktif vakit satırındaki `Aktif` rozeti kaldırıldı, vurgulu arka plan/çerçeve korundu. `SettingsPanel` yalnızca uygulama ayarlarına indirildi; Namaz Vakitleri ve Kıble Pusulası kısayolları yalnızca Fihrist/katalogda kalır. Defter satırlarındaki sağdaki sabit `BookmarkPlus` düğmeleri kaldırıldı; satır numarası bir düğmeye dönüştürülüp dokunulunca satır yer imi eklenip kaldırılıyor ve yer imli satır numarası yanında kırmızı `Bookmark` ikonu ile kırmızı vurgu gösteriliyor. Üst bardaki `PrayerTimeIndicator` etiketi mobil dikeyde gizli kalırken yatay (`landscape`) ve `sm+` genişliklerde vakit adı + ikon birlikte gösteriliyor; kompakt yatay CSS'teki gizleme ve daraltma kuralları kaldırıldı.
- **Koyu temada ayet ve kelime vurgu kontrastı (Faz 32):** `src/index.css` içine Tailwind v4 `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *))` eklenerek `dark:` yardımcı sınıfları sistem tercihi yerine uygulamanın `data-theme="dark"` kök özniteliğine bağlandı. `VerseView` ve `MushafPage` meal satırlarında açık tema vurguları (`verse-playing bg-emerald-soft/55 ring-1 ring-emerald-deep/20` ve `bg-gold-200/35`) korunurken koyu tema için çalan/seçili ayet `dark:bg-emerald-800/45 dark:ring-amber-300/30`, aktif ayet `dark:bg-amber-400/15 dark:ring-1 dark:ring-amber-300/30` aldı. Arapça metin `text-ink-950 dark:text-[#f5f0e6]` ile her iki temada opak kaldı. `MushafLines` kelime kutucukları için koyu tema kuralları `.mushaf-token-playing` zeminini `rgba(6, 95, 70, 0.45)` ve amber-300/30 halkayla, `.mushaf-token-active` zeminini `rgba(251, 191, 36, 0.15)` ve amber-300/30 halkayla değiştirip metin rengini `#f5f0e6`, opaklığı `1` yaptı; koyu `verse-playing` gölgesi de altın tonlu iç çizgiye güncellendi. Böylece koyu temada kelime/ayet kutucukları açık/beyazımsı zeminden koyu zümrüt-altın tonlu yarı saydam zemine geçti.
- **Sure başlık kutusu ve Besmele hizalama düzeltmesi (Faz 31):** Sayfa ortasında başlayan surelerin 15 satırlı Mushaf içindeki `MushafSurahHeading` banner'ı `mushaf-surah-heading-stacked` / `mushaf-surah-heading-inline` sınıflarına ayrıldı. Dikey (iki satır kaplayan) banner'a `pb-6` (`1.5rem`), yatay banner'a `pb-3` alt dolgu verildi; Besmele satırına ortak `mushaf-surah-basmala` sınıfıyla `line-height: 2.1`, `padding-bottom: 0.35em` ve `overflow: visible` uygulandı, yatay banner'daki `truncate` kaldırılıp `flex-wrap` ile dar ekranlarda alt satıra sarkması sağlandı. `SurahBanner` çerçevesi `overflow: visible` ve daha geniş alt dolgularla (`clamp(2rem, 3.4vw, 2.75rem)`, mobil `2.25rem`) güçlendirildi; Besmele satırı `line-height: 2.25` + `padding-bottom: 0.5em` ile alt harekeler ve *Mim* kuyruğu için en az 12px'lik ek pay sağlandı.
- **Besmele taşması ve iOS PWA üst bar uyumu (Faz 30):** `SurahBanner` çerçevesi `h-auto pb-5` ile esnek yüksekliğe alındı; alt iç boşluk masaüstünde `clamp(1.75rem, 3vw, 2.25rem)`, mobilde `1.85rem` olacak şekilde artırıldı ve Besmele satırına `leading-relaxed` / `line-height: 2.2` + `padding-bottom: 0.35em` verilerek alt harekeler ile *Mim* uzantısının çerçeve dışına taşması engellendi. `index.html`'e `viewport-fit=cover`, `apple-mobile-web-app-capable` ve `apple-mobile-web-app-status-bar-style=black-translucent` eklendi; `theme-color` başlangıçta açık krem `#f6f2e6` olarak tanımlandı ve `useTheme` tema değişiminde açık `#f6f2e6` / koyu `#111a16` değerlerini günceller. `ReaderHeader` ve `SiteHeader` üst barlarına `pt-[env(safe-area-inset-top)]` eklendi; okuyucu üst bar yüksekliği `--reader-header-content-h` + güvenli alan toplamı (`--reader-header-h`) olarak hesaplanarak sabit panellerin ve yan çubukların konumuyla uyumlu tutuldu.
- **Birleştirilmiş meal gruplama ve Media Session temizliği (Faz 38):** `ScrollReader` akış görünümünde ardışık ayetlerin `tr` metni trim + boşluk normalizasyonu sonrası birebir aynıysa meal tek blokta gruplanır; meal yalnızca grubun son ayetinin altında bir kez gösterilir ve rozet `74:11–14` gibi aralık olur (tek ayette `74:11` korunur). Ayet verileri değiştirilmez; her ayetin Arapça metni, numarası, seçimi/kopyalama/tefsir erişimi aynı kalır. `useQuranAudio` içine `clearMediaSession` eklendi: `<audio>` durdurulup `src` kaldırılır ve `load()` çağrılır, `navigator.mediaSession.playbackState = 'none'`, `metadata = null` ve `play/pause/previoustrack/nexttrack/stop` action handler'ları `null` yapılır. `stop` aksiyonu mevcut `reset` fonksiyonuna bağlandı; `pagehide` sırasında ses çalmıyorsa (`audio.paused`) oturum temizlenir, çalıyorsa kilit ekranı kontrolleri korunur. `reset`, oynatıcı kapatma ve bileşen unmount akışları aynı temizliği kullanır; yeniden oynatma başlarken handler'lar yeniden kurulur.
- **Lafzatullah ve durak renklendirmesi (Faz 36):** `src/lib/arabic.ts` içine `arabicWordKey` (hareke, hamzat wasla, üstün elif, tatweel ve Kur'anî işaretleri atıp yalnızca harfleri bırakır; `\u0671/\u0622/\u0623/\u0625` → `ا`, `\u0649` → `ي`), `isLafzatullahWord` (`الله`, `لله`, `بالله`, `تالله`, `والله`, `فالله`, `اللهم`, `رب`, `ربي`, `ربك`, `ربكم`, `ربه`, `ربهم`, `ربنا`) ve `splitArabicText` eklendi. `splitArabicText` metni **yalnızca boşluktan** böler: boşlukla ayrılmış bağımsız durak kümeleri (`\u06D6–\u06DC`, `\u06DE` ۞, `\u06E9` ۩) `waqf`, diğerleri `word` segmenti olur; kelime içine yapışık işaretler (ör. `عِوَجَاۜ`, `وَيَبْصُۜطُ`) asla bölünmez, böylece Arapça harf birleşimi (shaping) bozulmaz. Yeni `src/reader/ArabicText.tsx` bileşeni yalnızca tam kelime ve bağımsız durak segmentlerini `text-red-700 dark:text-red-400` sınıflı `<span>` içine alır; `MushafLines` (token metni) ve `VerseView` (ayet metni) bu bileşeni kullanır. `ReaderSettings.colorLafzatullah` (varsayılan `true`) Ayarlar menüsündeki **“Lafzatullah ve Durakları Renklendir”** anahtarıyla yönetilir ve `ReaderApp` → `MushafPage` / `ScrollReader` → `MushafLines` / `VerseView` zinciriyle aktarılır.

## Tamamlanan Modüller

- [x] Depo başlatma ve ilerleme günlüğü
- [x] Vite + React + TypeScript + Tailwind + PWA kurulumu
- [x] Marka kimliği: SVG favicon, PNG ikon seti, maskable ikon, OG görseli, manifest
- [x] Animasyonlu Splash ekranı ve yumuşak geçiş
- [x] Ana sayfa kabuğu: Header (mobil menü), Hero + temsilî Mushaf/Defter önizlemesi, özellik kartları, üç adımlık akış, hakkında makalesi, footer
- [x] SEO dosyaları: `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `auth.html`
- [x] Vercel SPA yapılandırması ve doğrulama
- [x] Faz 2: Dexie.js şeması (`notes`, `bookmarks`, `readingProgress`, `settings`)
- [x] Faz 2: Kur'an veri üreticisi ve statik veri parçaları (`meta.json`, 604 sayfa, 114 sure)
- [x] Faz 2: Mushaf sayfa görünümü, tezhip çerçevesi, sure banner'ı, ayet gülleri, cüz/hizb işaretleri, satır arası meal
- [x] Faz 2: Kesintisiz akış modu, sonsuz yükleme, hedef ayete kaydırma ve konum takibi
- [x] Faz 2: Sol katalog (Sureler/Cüzler/Sayfalar, arama, mobil çekmece, masaüstü daraltma)
- [x] Faz 2: Alt sayfa kontrol çubuğu, klavye ok tuşları, URL senkronizasyonu, ayar ve okuma konumu kalıcılığı
- [x] Faz 2: Ana sayfa giriş bağlantıları (`/oku`), PWA veri önbelleği ve dokümantasyon güncellemesi
- [x] Ara görev: Canlı domain `https://defter.farukozdemir.com` güncellemesi (SEO/GEO dosyaları, meta/JSON-LD, `.env.example`)
- [x] Faz 3: Çizgili defter paneli (masaüstü yan yana, mobil sekme), satır odaklı düzenleme, Enter/ok tuşları, debounce ile IndexedDB kaydı
- [x] Faz 3: Caveat / Architects Daughter font seçici ve tercihin kalıcılığı
- [x] Faz 3: İsimlendirilebilir ayet ve defter satırı yer imleri, katalogda aranabilir liste, silme, hedefe kaydırma ve vurgulama
- [x] Faz 3.1: Satır içi biçimlendirme (`*kalın*`, `_italik_`, `~çizili~`, `` `vurgu` ``, `==fosforlu==`), Ctrl/Cmd+B/I kısayolları, blur'da biçimlenmiş görünüm, ham metin kalıcılığı
- [x] Faz 4: EveryAyah ayet bazlı ses motoru, 6 hafızlı seçilebilir oynatıcı paneli, otomatik ayet/sure geçişi, hız ve ilerleme kontrolü
- [x] Faz 4: Çalan ayet vurgusu, Mushaf sayfası ve kesintisiz akışta otomatik takip/kaydırma, çevrimdışı uyarısı ve tercih kalıcılığı
- [x] Faz 5: Dexie v2 `tombstones` şeması, yedek birleştirme/silme koruması, Google Drive `appDataFolder` dosya katmanı
- [x] Faz 5: Google Identity Services girişi, oturum geri yükleme, çıkışta jeton iptali, yapılandırılmamış kurulum desteği
- [x] Faz 5: Otomatik/debounce eşitleme, uzak verilerin arayüze yansıması, başka cihazda son kalınan sayfaya otomatik yönlendirme, bulut paneli
- [x] Faz 6: Quran.com `line_number` verisiyle 15 satırlık Medine Mushafı sayfa düzeni, sure başlığı/besmele yuvaları, cüz/hizb işaretleri, akış modunda sayfa ayraçları
- [x] Faz 6: Ayet gülü SVG metin hizalaması (1–3 hane), tabular sayfa göstergesi, RTL sayfa yönü ve mobil swipe hareketleri
- [x] Faz 6: Sürüklenebilir Mushaf/Defter split-pane ve gelişmiş Enter (satır bölme + alt satırları kaydırma) davranışı
- [x] Faz 7: PWA doğrudan Mushaf açılışı, Home düğmesinin kaldırılması, katalog sabitleme + ayete hızlı git, tekrar eden sure bilgisinin temizlenmesi
- [x] Faz 7: Ayarlar çekmecesi (hafız, defter fontu, meal, takip, bulut durumu), Açık/Koyu/Otomatik tema sistemi
- [x] Faz 7: Kompakt audio şeridi, navigasyonda ses belleği sıfırlama, mobil alt kontrol barı ve yatay immersive mod
- [x] Faz 8: Ayet tıklama/sağ tık/uzun basma etkileşim paneli; Arapça + meal + referans kopyalama ve "Kopyalandı" bildirimi
- [x] Faz 8: Kelime sözlüğü (okunuş, kök, Türkçe anlam) ve Türkçe tefsir panelleri; Dexie v3 IndexedDB önbellekleri ve çevrimdışı önbellek okuma
- [x] Faz 8: Workbox ses/API önbellekleri, IndexedDB ses topaklarıyla çevrimdışı tilavet, manifest doğrulaması ve güçlendirilmiş çevrimdışı deneyim
- [x] Faz 9: Mushaf satırlarında doğal RTL Arapça akış, kelime aralarında normal boşluk, büyütülmüş punto ve `line-height: 2.1`
- [x] Faz 9: Uzun satırlar için sayfa bazlı otomatik sığdırma ölçeği, Fatiha ve Bakara başı için süslü çerçeveli ortalı özel düzen
- [x] Faz 10: Katalog alt başlığı ve statik alt bar metinlerinin temizlenmesi, büyük sayfa kontrol barının kaldırılması
- [x] Faz 10: Masaüstü yüzen kenar sayfa okları, tıklanabilir `sayfa / 604` rozeti ve sayfa atlama popover’ı, üst bar ortasında kompakt Hızlı Git seçicisi
- [x] Faz 10: Mobil alt barda RTL yön düzeltmesi (solda `< Sonraki`, sağda `Önceki >`)
- [x] Faz 10: Yer imi silme için satır içi “Sil / Vazgeç” onayı ve IndexedDB/Drive silme akışı
- [x] Faz 11: Sure başlığı banner'ında Arapça sure adı/Besmele çakışmasının giderilmesi, büyütülmüş punktolar ve kenar tezhip motifleri
- [x] Faz 11: Mobil Arapça hatlarda `line-height: 2.25`, yüksek kontrastlı ayet gülü rakamları, üst bardan `604 sayfa` ve katalogdan başlık satırının kaldırılması
- [x] Faz 12: Masaüstünde sayfa içeriğini itmeyen sağ alt yüzen kompakt oynatıcı; mobil üst bardan katalog ve ses ikonlarının kaldırılması
- [x] Faz 12: Mobil katalog çekmecesinin alt navigasyon barının üzerinde konumlanması, karartılmış alan ve seçim ile otomatik kapanması
- [x] Faz 13: Standalone/kurulu algısı, `appinstalled` + `pwa_installed` kalıcı hafızası ve `getInstalledRelatedApps()` kontrolüyle PWA kurulum önerisini gizleme
- [x] Faz 13: Android/Chromium için `beforeinstallprompt` tabanlı yükleme butonu, iOS Safari için Paylaş > Ana Ekrana Ekle yönergesi ve kalıcı kapatma
- [x] Faz 14: 1. sayfadaki Juz rozetinin tezhip çerçevesi içine hizalanması, sure banner'ında Arapça ad–Türkçe alt başlık arası 6px boşluk ve Mushaf sayfası alt dolgusunun 12px artırılması
- [x] Faz 15: Fâtiha ve Bakara sayfalarında Mushaf modunda meal kartlarının kaldırılması, 8 satırlı ortalı dolgun Mushaf mizanpajı ve tezhipli iç çerçeve; sağlamlaştırılmış koyu tema çerçevesi
- [x] Faz 16: 1. ve 2. sayfalarda Mushaf çerçevesi altında 3–604. sayfalarla tutarlı `SATIR ARASI MEAL` bloğu ve meal kapatma davranışı
- [x] Faz 17: Üst bardan `Dinle` ve yüzen oynatıcı mantığının kaldırılması; defter altında sabit (docked) kompakt player, dairesel ilerleme halkası, hız seçici ve Ayarlar içindeki `?` biçimlendirme ipucu
- [x] Faz 18: Ayet ve meal kartlarındaki tekil yer imi ikonlarının kaldırılması; Ayet İşlemleri panelinde 4'lü (`İşaret / Kopyala / Sözlük / Tefsir`) düzen ve isimli yer imi ekleme/düzenleme
- [x] Faz 18: Workbox `skipWaiting` / `clientsClaim` / `cleanupOutdatedCaches`, `index.html` `NetworkFirst`, açılış + odağa gelince `registration.update()` ve `controllerchange` otomatik yenileme; Vercel no-cache başlıkları
- [x] Faz 19: Mushaf altı meal bloğundan `Satır Arası Meal` başlığının kaldırılması, yatay modda sabit ve ultra-kompakt (40px) üst/alt bar ile scroll jitter'ının giderilmesi, Akış modunda yeni sure başlığından önce sayfa ayracının gösterilmesi
- [x] Faz 20: Mobil alt bar merkezinde ilerleme halkalı tek Play/Pause kontrolü, ikinci dairesel butonun kaldırıldığı ince durum şeridi (`|<` · ayet bilgisi · `>|` · hız · `×`), `×` ve aşağı kaydırma ile sesi durdurup kapatma, dinamik içerik alt boşluğu
- [x] Faz 21: Dokunmatik/kısa ekran mobil kontrol algısı, yatayda üst bar katalog düğmesi ve mod etiketlerinin gizlenmesi, `305 / 604` sayfa rozetinin tek satırda sabitlenmesi
- [x] Faz 21: Mobil/tablet yatay modda yüzen oynatıcı şeridinin kaldırılıp Katalog–entegre oynatıcı–Defter tek satırlık alt bar düzenine geçilmesi, yatay Play/Pause ikonunun ve ilerleme halkasının görünür hale getirilmesi, dikey/yatay otomatik geçişte şeridin geri dönmesi
- [x] Faz 22: Mobil yatay alt barın `justify-between` ile sol (`Katalog`, `< Sonraki`), orta (tek kapsülde `|<` · Play/Pause · `>|` · ayet etiketi · hız · koşullu `×`) ve sağ (`Önceki >`, `Defter`) gruplara ayrılması, kompakt player kapsülü ve ses aktif değilken durdur düğmesinin gizlenmesi
- [x] Faz 23: `useWakeLock` ile Screen Wake Lock API, Ayarlar'da varsayılan açık “Okurken Ekranı Açık Tut” anahtarı, gizlenince bırakıp görünür olunca yeniden talep etme
- [x] Faz 23: Media Session metadata (sure · ayet, hafız, uygulama ikonu) ve kilit ekranı `play` / `pause` / `previoustrack` / `nexttrack` kontrol bağlantısı, tek `<audio>` referansının `src` güncellemesiyle kesintisiz ayet geçişi
- [x] Faz 23: Ayarlar ve Fihrist'ten açılan Kıble Pusulası modalı; geolocation + Kâbe kerterizi, `deviceorientationabsolute` / iOS `requestPermission()` canlı pusula ibresi ve sensörsüz cihazlarda açı-yön tarifi
- [x] Faz 24: `localStorage` cihaz kimliği/etiketi, Dexie v4 `lastRead` şeması ve debounce ile IndexedDB + Google Drive yedeğine `lastRead` yazımı (Mushaf sayfası ve akış ayet değişimleri dahil)
- [x] Faz 24: Açılış, `focus` ve `visibilitychange` tetiklemeli sessiz Drive `lastRead` kontrolü; zorla yönlendirme yerine kapatılabilir “Okumaya Devam Et” bildirim kartı, **Devam Et** navigasyon/vurgulama ve `×` reddetme kalıcılığı
- [x] Faz 26: AlAdhan API `method=13` (Diyanet) aylık takvim ve Hicri tarih çekimi, Dexie v5 `prayerTimes` ay bazlı IndexedDB önbelleği, `enableHighAccuracy: false` geolocation + BigDataCloud ters coğrafi kodlama ve Türkiye/dünya şehirleriyle manuel seçim
- [x] Faz 26: Üst bar vakit göstergesi (`reader-prayer-chip`), konum/Hicri tarih/altı vakit/aktif vurgu/canlı geri sayım içeren `Namaz Vakitleri` modalı, tek tık Kıble Pusulası geçişi ve Ayarlar/Fihrist kısayolları
- [x] Faz 27: Kıble Pusulası'nda otomatik konum isteğinin kaldırılıp tıklama tetiklemeli “Konum ve Pusula İzni Ver” akışına geçirilmesi; aynı `onClick` içinde geolocation + iOS `DeviceOrientationEvent.requestPermission` çağrısı ve `err.code === 1` için Türkiye/Dünya şehir seçici
- [x] Faz 27: İlk açılışta ve akış modunda `lastRead.updatedAt` ezilmesinin engellenmesi, 30 saniyelik Drive `lastRead` kontrolü ve Bulut panelinde “Şimdi Eşitle” ile diğer cihaz konumunun taranıp `ContinueReadingBanner` tetiklenmesi
- [x] Faz 28: Yer imli ayetlerin Mushaf ayet gülü yanında ve satır arası meal listesinde kırmızı yer imi ikonuyla (`text-red-600 fill-red-600`) işaretlenmesi; yer imi kaldırılınca işaretin kalkması
- [x] Faz 28: Namaz Vakitleri modalında aktif vakit satırındaki `Aktif` rozetinin kaldırılması (vurgulu satır korunarak) ve Ayarlar menüsünden Namaz Vakitleri/Kıble Pusulası kartlarının çıkarılıp yalnızca Fihrist'te bırakılması
- [x] Faz 28: Mobil Çalışma Defteri'nde sağdaki sabit yer imi düğmelerinin kaldırılıp satır numarasına dokunarak yer imi ekleme/kaldırma ve satır numarası yanında kırmızı yer imi işareti gösterilmesi
- [x] Faz 28: Üst bardaki sıradaki namaz vakti göstergesinin mobil dikeyde ikon olarak kalması, mobil yatayda vakit adı + sembol birlikte gösterilmesi
- [x] Faz 30: `SurahBanner` Besmele satırının alt harekeler ve Mim uzantısıyla çerçeveden taşmasının esnek yükseklik, artırılmış alt dolgu ve satır yüksekliğiyle engellenmesi
- [x] Faz 30: iOS PWA `black-translucent` durum çubuğu, `viewport-fit=cover`, temaya göre dinamik `theme-color` (`#f6f2e6` / `#111a16`) ve üst barlarda `safe-area-inset-top` dolgusuyla çentik alanının kesintisiz bütünleşmesi
- [x] Faz 31: Sayfa ortasında başlayan surelerin `MushafSurahHeading` çerçevesine `pb-6`, Besmele satırına `line-height: 2.1`, alt pay ve görünür taşma verilmesi; yatay banner'da `truncate` kaldırılıp sarmalı düzene geçilmesi ve `SurahBanner` alt dolgusunun artırılmasıyla Besmele harekelerinin çerçeve alt çizgisi içinde kalması
- [x] Faz 32: Koyu temada Mushaf kelime kutucukları ile Akış/Mushaf ayet vurgularında açık renkli yarı saydam zemin yerine `data-theme="dark"` bağlı koyu zümrüt/altın yarı saydam zemin, amber halka ve opak `#f5f0e6` metin rengi
- [x] Faz 33: 114 surenin Türkçe adlarındaki `â`, `î`, `û`, `Â`, `Î`, `Û` karakterlerinin standart Türk harflerine dönüştürülmesi; Fihrist aramanın `normalizeTurkishSearch(text)` ile Türkçe küçük harf, şapka ve kesme/tire duyarsız hale getirilmesi; "Okumaya Devam Et" bildiriminde eski kayıtlardaki şapkalı adların da normalize edilmesi
- [x] Faz 34: Mushaf görünümünde seçili/dinlenen ayetin vurgulanan kelime kutularının `inline-block`, `py-[1px]`, `leading-normal` ile satır yüksekliği içinde kalması; tekil `border`/`ring`/`box-shadow` çerçevelerinin kaldırılıp yumuşak `bg-emerald-600/12` (açık tema) ve `bg-emerald-800/35` (koyu tema) zemin ile `rounded-sm` kullanılarak kesintisiz görünüm sağlanması
- [x] Faz 36: `arabicWordKey` + `isLafzatullahWord` + `splitArabicText` ile yalnızca tam kelime (`الله`, `لله`, `بالله`, `تالله`, `والله`, `فالله`, `اللهم`, `رب` ve türevleri) ve boşlukla ayrılmış bağımsız durak işaretlerinin (`\u06D6–\u06DC`, `۞`, `۩`) `text-red-700 dark:text-red-400` ile renklendirilmesi; `ArabicText` bileşeninin `MushafLines` ve `VerseView`'a bağlanması, Ayarlar'da varsayılan açık “Lafzatullah ve Durakları Renklendir” anahtarı

## Doğrulama (Faz 36)

- `npm run lint` (oxlint) ve `npm run build` (`tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright kullanılmadı. Veri doğrulaması (Node 22 doğrudan TS import): 604 Mushaf sayfasında 3501 Lafzatullah/Rabb kelimesi ve 4577 bağımsız durak işareti eşleşti; `ٱللَّهِ ۗ` → `[word, space, waqf]`, `۞ إِنَّ` → `[waqf, space, word]`, `ٱلْعَظِيمِ ۩‏` → `[word, space, waqf]`; kelime içine yapışık `عِوَجَاۜ` tek parça kaldı ve bölünmedi.
- Çalışma ağacı başlangıçta yalnızca izlenmeyen `PROMPT.md` dışında temizdi; geri alınacak kelime içi `<span>` parçalayan kod yoktu.

## Doğrulama (Faz 34)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (1280×900 masaüstü, 390×844 mobil, `/oku/sayfa/2`):
  - Masaüstü açık tema: vurgulu kelime `display: inline-block`, dikey dolgu `1px`, `line-height: 46.8px`, `border-radius: 2px`, arka plan `bg-emerald-600/12` (`oklab(... / 0.12)`), `border: 0`, `box-shadow: none`. Kutu yükseklikleri `44.6px` / `47.85px`; satır kutusu `59.88px` içinde kalıyor ve alt satıra kalan boşluk `7.05px` / `3.79px`.
  - Masaüstü koyu tema: arka plan `bg-emerald-800/35` (`oklab(... / 0.35)`), metin `rgb(245, 240, 230)`, opaklık `1`; taşma veya gölge/halka yok.
  - Mobil açık tema: kutu yükseklikleri `30.34px` / `32.75px`, satır kutusu `60.66px` içinde; alt satıra boşluk `6.41px` / `4.01px`. Konsol ve sayfa hatası yok.

## Doğrulama (Faz 33)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- `normalizeTurkishSearch` doğrulaması (Node 22 `--experimental-strip-types`): `enam` ve `En’âm` → `En'am`, `ali imran` ve `Âl-i İmrân` → `Al-i İmran`, `nisa` → `Nisa`, `yunus` → `Yunus`, `fatiha`/`Fâtiha` → `Fatiha`, `ibrahim` → `İbrahim`, `Şuarâ` → `Şuara`, `NAS` → `Nasr` sorguları eşleşti.
- Veri doğrulaması: `public/quran/meta.json` ve 114 sure parçasının tamamında şapkalı sure adı kalmadı; meta ve parça adları birebir tutarlı. Eski kayıtlar için `normalizeSurahName('Âl-i İmrân')` → `Al-i İmran`.

## Doğrulama (Faz 32)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Uygulama içi tarayıcı (`/oku/sayfa/1`, `document.documentElement.dataset.theme = 'dark'`):
  - `.mushaf-token.mushaf-token-playing`: arka plan `rgba(6, 95, 70, 0.45)`, `box-shadow` `rgba(252, 211, 77, 0.3)` + iç altın çizgi, metin `rgb(245, 240, 230)`, opaklık `1`.
  - `.mushaf-token.mushaf-token-active`: arka plan `rgba(251, 191, 36, 0.15)`, amber `rgba(252, 211, 77, 0.3)` halka, metin `rgb(245, 240, 230)`, opaklık `1`. Açık temada mevcut `.mushaf-token-active` zemini `rgba(236, 217, 168, 0.5)` korundu.
  - Akış ayet vurgusu: `dark:bg-emerald-800/45` + `dark:ring-amber-300/30` çalan bloğu yaklaşık `oklab(... / 0.45)` zemin ve amber halkayla, `dark:bg-amber-400/15` + `dark:ring-1 dark:ring-amber-300/30` aktif bloğu `1px` amber halkayla boyadı; Arapça metin `rgb(245, 240, 230)` opak kaldı. Konsol ve sayfa hatası yok.

## Doğrulama (Faz 31)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Uygulama içi tarayıcı (846px genişlik):
  - Mâide sayfası `/oku/sayfa/106`: başlık çerçevesi 182,3px yüksekliğinde; Besmele satırı altı ile çerçeve alt kenarı arasında `24px` iç dolgu (`gap: 24px`), `overflow: visible`, satır yüksekliği `2.1` ve `padding-bottom: 0.35em`; yatay taşma yok.
  - Âl-i İmrân sayfası `/oku/sayfa/50`: aynı dikey banner ölçüleriyle çerçeve alt kenarı Besmele satırının `25px` altında; `scrollWidth = clientWidth = 846`, Besmele harekeleri çerçeve içinde ferahça görünüyor.
  - Akış modu `/sure/5`: `SurahBanner` çerçevesi `33,5px` alt dolgu payıyla Besmele satırını sarıyor; `overflow: visible`, yatay taşma yok.
  - Tek satırlık yatay banner (`/oku/sayfa/208`): çerçeve alt payı `13px`, Besmele `overflow: visible` ve `scrollWidth = clientWidth = 846`; taşma veya kırpma yok. Konsol ve sayfa hatası yok.

## Doğrulama (Faz 28)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900 masaüstü; 390×844 mobil dikey; 844×390 mobil yatay):
  - Masaüstü `/oku/sayfa/3` sayfasında `2:6` ayetine Ayet İşlemleri > İşaret ile yer imi eklendi; hem Mushaf ayet gülü yanında hem sayfa altı meal listesinde `svg.fill-red-600` işareti göründü (`mealMark: 1`, `lineMark: 1`). Katalog > Yer İmi sekmesinden silme onayı verilince işaretler kayboldu (`mealMarkAfter: 0`, `lineMarkAfter: 0`).
  - Ayarlar panelinde `Namaz Vakitleri` ve `Kıble Pusulası` bulunmadı (`false`, `false`); Fihrist/katalogda ikisi de mevcut (`true`, `true`). Namaz Vakitleri modalında aktif `data-prayer` satırı bulundu ve satır metninde `Aktif` rozeti yoktu (`hasAktifBadgeInActiveRow: false`).
  - Mobil dikeyde üst bar namaz etiketi `display: none` kaldı; Defter görünümünde sağdaki sabit yer imi düğmesi sayısı `0` ölçüldü. 1. satır numarasına dokununca `aria-label` “1. satırın yer imini kaldır” oldu, satır numarası kırmızı renge döndü ve yanında `svg.fill-red-600` ikonu göründü; tekrar dokununca yer imi kaldırıldı ve ikon kayboldu.
  - Mobil yatayda `reader-shell is-landscape-compact is-mobile-controls is-landscape-player` sınıflarıyla üst bar namaz etiketi görünür kaldı (`display: block`, genişlik `81.125px`, yükseklik `28px`). Tüm senaryolarda konsol ve sayfa hatası yok.

## Doğrulama (Faz 27)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (390×844 mobil bağlam; sahte geolocation ve `DeviceOrientationEvent.requestPermission`):
  - Kıble Pusulası açıldığında konum isteği otomatik tetiklenmedi; “Konum ve Pusula İzni Ver” düğmesi görünürdü. Tıklamada çağrı sırası `geolocation → orientation` oldu ve seçenekler `enableHighAccuracy: false`, `timeout: 10000`, `maximumAge: 300000` gönderildi. İstanbul koordinatlarıyla `152°`, `güneydoğu` ve ~`2.405 km` gösterildi.
  - İzin reddi (`code: 1`) senaryosunda hata mesajıyla birlikte 99 seçenekli (81 Türkiye + dünya + başlangıç) “Kıble için il veya şehir seç” dropdown’ı açıldı; `İstanbul` seçilince `152°`, `Konum: İstanbul` ve yığın taşması olmadan sonuç görüntülendi. Konsol ve sayfa hatası yok.
- Yerel `lastRead` testi (Playwright + Chrome 1440×900):
  - IndexedDB’ye `page: 37`, `updatedAt: 1700000000000` kaydı yazılıp `/oku` açıldığında 1,5 sn sonra dahi `updatedAt` değişmedi; `ArrowLeft` ile 38. sayfaya geçilince `updatedAt` arttı.
  - Akış modu ayarında `Kıyâmet 75:1` / `updatedAt: 1650000000000` kaydıyla `/oku` açıldığında programatik kaydırma sonrası `/sure/75` adresinde `updatedAt` korundu.
- Sahte Google OAuth oturumu ve Drive API yanıtlarıyla (Playwright + Chrome 1440×900):
  - Cihaz B açılışında Drive’daki cihaz A kaydı (`Kıyâmet 75:1`, sayfa 577) için “Diğer cihazda kaldığınız yer: Kıyâmet 75:1 (Sayfa 577)” bildirimi çıktı; yerel `lastRead.updatedAt` ve `deviceId` değeri korundu. `×` ile kapatınca reddedilen `updatedAt` `localStorage`’a yazıldı ve bildirim kalktı.
  - Uzak kayıt `Nisâ 4:10` / sayfa 100 olarak değiştirilip 30 saniyelik zamanlayıcı hızlandırılarak beklendiğinde bildirim otomatik yeniden göründü.
  - Ayarlar > Google Drive Yedeği panelindeki “Şimdi Eşitle” tıklaması, uzak kayıt cihaz A’da `Kıyâmet 75:1` olarak değiştirildiğinde eşitleme sonrası `ContinueReadingBanner`’ı tetikledi. Tüm senaryolarda konsol ve sayfa hatası yok.

## Doğrulama (Faz 26)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900 masaüstü ve 390×844 mobil bağlam; sahte AlAdhan/BigDataCloud yanıtları, izinli ve reddedilen geolocation):
  - İzinli akışta İstanbul koordinatlarıyla tek `GET /v1/calendar/{YYYY}/{MM}?latitude=41.0082&longitude=28.9784&method=13` isteği ve tek ters coğrafi kodlama isteği atıldı; ters coğrafi kodlama sonucu `Fatih, İstanbul` gösterildi. Üst bar göstergesi `İmsak · 09:10` biçiminde sıradaki vakit ve kalan süreyi verdi. IndexedDB `mushafnotes.prayerTimes` tablosunda `${YYYY-MM}:41.008:28.978` anahtarıyla 31 günlük ay takvimi `timezone: Europe/Istanbul` olarak önbelleklendi.
  - Modalde seçili konum `Fatih, İstanbul`, Hicri tarih `21 Cemâziyelâhir 1448`, altı vakit (`İmsak`, `Güneş`, `Öğle`, `İkindi`, `Akşam`, `Yatsı`) listelendi; sahte saatte aktif `Yatsı` satırı `Aktif` rozeti ve yeşil vurguyla, sıradaki vakit `İmsak` olarak gösterildi; canlı geri sayım `09:10:54 → 09:10:53` olarak azaldı. `Kıble Pusulası` düğmesiyle modal kapanıp Kıble Pusulası modalı açıldı.
  - Sayfa yeniden yüklendiğinde aynı ay için API ve ters coğrafi kodlama istek sayıları `1` kaldı (IndexedDB önbelleğinden okundu); konsol ve sayfa hatası yok.
  - Konum izni reddedilen mobil akışta göstergede `Vakitler` göründü; modalda `Konum seçilmedi` ve “Konum izni verilmedi…” mesajı ile 99 seçenekli (81 Türkiye + dünya) şehir listesi çıktı. `Ankara` seçildiğinde `latitude=39.9334`, `longitude=32.8597`, `method=13` isteğiyle vakitler yüklendi, konum `Ankara` olarak güncellendi ve yatay taşma oluşmadı.

## Doğrulama (Faz 24)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900 masaüstü; 390×844 mobil bağlam; sahte Google OAuth/Drive API ve kalıcı oturum):
  - Masaüstünde `deviceLabel` `Masaüstü`, mobil bağlamda `Mobil` üretildi; `localStorage` içinde benzersiz `deviceId` açılışta oluşturuldu. Klavye ile 2. sayfaya geçince 450 ms debounce sonrası IndexedDB `lastRead` kaydı `{ page: 2, surahId: 2, surahName: 'Bakara', ayahNumber: 1, updatedAt, deviceId, deviceLabel }` olarak doğrulandı; aynı yapının Drive yedeğine yüklendiği görüldü.
  - Farklı cihaza ait daha yeni uzak `lastRead` (`Kıyâmet 75:1`, sayfa 577) açılışta ekranı sayfa 1’de bırakıp `Diğer cihazda kaldığınız yer: Kıyâmet 75:1 (Sayfa 577)` metinli bildirimi gösterdi; mobilde kart ekran dışına taşmadı ve yatay taşma oluşmadı. **Devam Et** tıklanınca `/oku/sayfa/577` açıldı, `#ayet-75-1` vurgulandı, yerel `lastRead` cihaz kimliği ve uzak damgadan yeni `updatedAt` ile güncellenip Drive’a yazıldı.
  - `×` tıklanınca bildirim kapandı ve `localStorage` içinde reddedilen `updatedAt` kaydedildi; aynı uzak damgayla `focus` kontrolünde bildirim tekrar görünmedi. Uzak kayıt yeni bir `updatedAt` ile güncellenip `focus` olayı tetiklendiğinde arka plan kontrolü bildirimi yeniden gösterdi ve ekran yine zorla değişmedi. Akış modunda ayet değişimi `lastRead` kaydını güncelledi; **Devam Et** `/sure/75` hedefine gidip `75:1` ayetini vurguladı. Konsol ve sayfa hatası yok.

## Doğrulama (Faz 23)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900; `wakeLock`, `mediaSession`, `geolocation` ve yön sensörü sahte API'leri, EveryAyah isteği sahte WAV ile karşılandı):
  - Wake Lock açılışta `request('screen')` bir kez çağrıldı; Ayarlar'daki “Okurken Ekranı Açık Tut” anahtarı varsayılan `aria-pressed="true"` geldi, kapatılınca sentinel serbest bırakıldı, yeniden açılınca yeni istek gönderildi. `visibilitychange` hidden -> `release`, visible -> yeniden `request` doğrulandı.
  - Media Session Play ile metadata `Fâtiha · 1:1`, hafız `Mişari Reşid el-Afâsî` ve 192/512 ikonlarıyla doldu; `play`, `pause`, `previoustrack`, `nexttrack` handler'ları kayıtlıydı. Kilit ekranı `pause` ve `play` aksiyonları çalma durumunu ve arayüzü değiştirdi; `nexttrack` ve `ended` otomatik geçişi başlığı `Fâtiha · 1:2` / `1:3` yaptı. Tüm geçişlerde oluşturulan `Audio` sayısı `1` kaldı.
  - Kıble Pusulası hem Ayarlar hem Fihrist/katalog düğmesinden açıldı; İstanbul koordinatlarında `152°`, `güneydoğu` ve ~`2.405 km` gösterildi. Sensörsüz masaüstünde 1,6 sn sonra dial kaldırılıp “Bu cihazda yön sensörü bulunamadı…” mesajı görüldü; `deviceorientationabsolute` (`alpha=90`) olayıyla canlı dial belirip `cihaz yönü 270°`, `kıble yönü 152°` etiketini verdi. Konsol ve sayfa hatası yok.

## Doğrulama (Faz 22)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (844×390 ve 667×375 yatay mobil, dokunmatik):
  - Alt bar iç kapsayıcısı `justify-content: space-between`; sol grup (`Katalog`, `Sonraki`) `x=8..158`, sağ grup (`Önceki`, `Defter`) sağ kenara yakın (`right=659` @667px / `836` @844px) ve orta kapsül iki yanla eşit boşluklu (`56px` @667px / `145px` @844px).
  - Sol/sağ grup içi boşluklar `8px` (`gap-2`); orta kapsül içi `Önceki ayet`, Play/Pause, `Sonraki ayet`, `Hazır · 1:1`, hız seçici arası tüm boşluklar `8px`, kapsül `36px` yüksekliğinde 40px bar içinde taşmadan duruyor.
  - Başlangıçta `Durdur ve kapat` (`×`) butonu yok (`0`); Oynat'a basınca kapsüle gelip `1` oldu, ayet etiketi `Fâtiha · 1:1` ve `×` eklendi; yatay taşma `0`, konsol ve sayfa hatası yok.

## Doğrulama (Faz 21)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (390×844 dikey mobil → 844×390 yatay mobil → dikey dönüş, EveryAyah sahte WAV ile karşılandı):
  - Dikey modda üst bar katalog düğmesi gizli ve alt bar standart 5'li düzende; Oynat ile yüzen şerit açıldı ve buton `Duraklat` oldu.
  - Yatay moda geçince yüzen şerit DOM'dan kalktı, entegre alt bar geldi; `Katalog` solda, ortada `Sonraki`, önceki ayet, Play/Pause, sonraki ayet, `Fâtiha · 1:1`, hız seçici, `Durdur ve kapat` ve `Önceki`, sağda `Defter` yer aldı; yatay taşma ve orta blok taşması `0`.
  - Yatay Play/Pause düğmesi `26×26px`, içindeki beyaz SVG ikon `14×14px` ve `display: block`; ilerleme halkası `34×34px` görünür; üst bardaki katalog düğmesi `display: none`.
  - Dikey moda dönünce alt bar standart 5'li düzene döndü ve yüzen kapatılabilir şerit otomatik geri geldi; yatayda `×` ile durdurunca dikeye dönüşte şerit kapalı kaldı. Konsol ve sayfa hatası yok.
- Playwright + Chrome (844×390 ve 667×375 yatay mobil):
  - `305 / 604` sayfa rozeti tek satırda (`white-space: nowrap`, taşma yok, `28px` yükseklik, `67.7px` genişlik); katalog düğmesi gizli; yatay taşma `0`.
  - `667×375` küçük yatay ekranda da entegre bar ve orta blok taşmadan sığdı.
- Playwright + Chrome (1440×900 masaüstü; 1024×768 dokunmatik tablet):
  - Masaüstünde katalog düğmesi ve Hızlı Git görünür, mobil alt bar gizli, docked oynatıcı var, yüzen şerit yok; `is-mobile-controls` eklenmedi.
  - 1024×768 dokunmatik yatay tablette masaüstü düzeni devreye girmedi: `is-mobile-controls is-landscape-player`, mobil alt bar ve entegre oynatıcı görünür, kenar çubuğu render edilmedi, katalog/Hızlı Git gizli.

## Doğrulama (Faz 20)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 8 `react(set-state-in-effect)` uyarısı korunuyor; yeni uyarı/hata yoktur.
- Playwright + Chrome (390×844, mobil dokunmatik; EveryAyah isteği sahte WAV ile karşılandı):
  - Başlangıçta merkez buton `Oynat`, halka ve şerit yok; Oynat'a basınca `Duraklat` oldu, dairesel halka `stroke-dashoffset` ile belirdi, `Fâtiha · 1:1` etiketli şerit açıldı ve `main` alt dolgusu `76.8px → 140.8px` arttı.
  - Şeritte yalnızca `Önceki ayet`, `Sonraki ayet`, `Durdur ve kapat` butonları, hız seçici ve ayet etiketi var; ikinci Play/Pause yok. Sonraki ayet `Fâtiha · 1:2` olarak güncellendi, çalan ayet vurgusu göründü.
  - `×` ile şerit kapandı, ses durdu, merkez `Oynat` oldu, halka ve ayet vurgusu temizlendi, alt dolgu eski değerine döndü. Yeniden başlatıp şeridi aşağı kaydırma sentetik dokunma hareketiyle aynı durdurma/kapatma davranışı doğrulandı.
  - Yatay taşma 0; konsol ve sayfa hatası yok.
- Playwright + Chrome (844×390 yatay mobil; 1440×900 masaüstü):
  - Yatay kompakt modda merkez buton `28×28px` ve `40px` barlık alana sığıyor, halka gizli, taşma yok; masaüstü sabit docked oynatıcı merkez Play düğmesini koruyor ve yüzen şerit render edilmiyor.

## Doğrulama (Faz 19)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - Mushaf 1. sayfada `Satır Arası Meal` metni DOM'da yok, 7 meal kartı ve 1px ince üst ayraç çizgisi korunuyor; 2. sayfada da başlık yok, 5 meal kartı duruyor.
  - Akış modunda `/sure/1` → 2. sure yüklenince `section[data-surah="2"]`ün ilk çocuğu `2. Sayfa` ayracı, hemen ardından `Bakara Sûresi` başlık kartı ve ayetler geldi; 2. surenin ilk ayetinde yinelenen ayraç yok, sonraki sayfa ayraçları `3. Sayfa`…`49. Sayfa` sırasıyla korunuyor.
- Playwright + Chrome (844×390, mobil yatay dokunmatik):
  - Üst bar ve alt bar iç yükseklikleri `40px` (kenarlıkla `41px`), mobil bar etiketleri gizli ve tek satır; `scrollY` 0 → 800 → 1310 yapıldığında her iki barın `top`/`bottom`/`height` değerleri birebir sabit kaldı, `transform: none`, `chrome-hidden` sınıfı yok.
- Konsol ve sayfa hatası yok.

## Doğrulama (Faz 18)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - Mushaf 1. sayfada meal kartlarında `button` sayısı `0`, ayet satırı yer imi ikonları `0`; Akış modunda `/sure/1` üzerindeki 293 ayet kartında tekil yer imi ikonu yok.
  - 1:1 Ayet İşlemleri panelinde 4 buton tek satırda (`grid-template-columns: 119px × 4`) ve etiketler yalnızca `İşaret`, `Kopyala`, `Sözlük`, `Tefsir`; “Arapça, meal ve referans”, “Okunuş, kök ve anlam”, “Türkçe Muhtasar Tefsir” açıklamaları DOM’da yok.
  - `İşaret` ile “Yer İmi Ekle” penceresi açıldı, “Sabır ayeti notum” kaydedildi (IndexedDB’de 1 kayıt); ikinci açılışta başlık “Yer İmi Düzenle”, ad önceden dolu geldi, “Kaldığım yer” olarak güncellendi (aynı kayıt, `updatedAt` yazıldı, kayıt sayısı 1); panel butonu `aria-pressed="true"` oldu.
  - Service Worker aktif ve sayfayı kontrol ediyor (`controller: true`); `dist/sw.js` içinde `skipWaiting`, `clientsClaim`, `cleanupOutdatedCaches` ve `app-index-html`/`NetworkFirst` route’u doğrulandı.
- Playwright + Chrome (390×844 ve 320×720, mobil dokunmatik):
  - Panel 4 eşit kolon (`84.5px × 4` ve `67px × 4`), etiketler taşmadan tek satırda; panel viewport içinde, yatay taşma `0`.
  - Odak olayında `ServiceWorkerRegistration.update()` çağrısı `1 → 2` arttı; konsol ve sayfa hatası yok.
- `vercel.json`: `/`, `/index.html`, `/sw.js`, `/registerSW.js` yanıtlarında `Cache-Control: no-cache, no-store, must-revalidate` tanımlı.

## Doğrulama (Faz 17)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - Üst barda `Dinle` / ses düğmesi yok; `.audio-dock` defter sütununun en altında (`x=1073`, genişlik `367px`, aside `368px`) sabit ve görünür; defter kaydırma alanı `overflow-y: auto`; eski biçimlendirme alt kutusu DOM'da yok.
  - Player yalnızca `Hazır · 2:1` etiketi, `0.75× / 1× / 1.25× / 1.5×` hız seçicisi, önceki/play/sonraki düğmeleri ve 2 SVG halka içeriyor; range slider, süre metni, hafız adı ve `X` yok.
  - EveryAyah isteği sahte sesle karşılandığında Play `Bakara · 2:1` etiketine ve `Duraklat` durumuna geçti, dairesel halka `stroke-dashoffset` ilerledi, Sonraki `Bakara · 2:2` yaptı, Duraklat çalıştı.
  - Ayarlar'da defter yazı tipi başlığındaki `?` ipucu açılarak `*kalın*`, `_italik_`, `~çizili~`, `` `vurgu` ``, `==fosforlu==` ve Ctrl/Cmd+B/I metnini gösterdi.
- Playwright + Chrome (390×844, mobil dokunmatik): sabit dock render edilmiyor; alt bar Oynat açıldığında kompakt yüzen player (X yok) göründü, etiket `Hazır · 2:1`, yatay taşma `0`.
- Konsol ve sayfa hatası yok.

## Doğrulama (Faz 16)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - Mushaf 1. sayfada `Satır Arası Meal` başlığı ve 7 meal kartı (`1:1–1:7`), 2. sayfada aynı başlık ve 5 meal kartı (`2:1–2:5`) göründü; 3. sayfada 11 meal kartı korunuyor.
  - 1. ve 2. sayfalarda 8 satırlı `mushaf-special-frame` çerçevesi (7 ve 6 metin satırı + başlık yuvaları) değişmeden kaldı; yatay taşma yok.
  - Ayarlardan `Türkçe meal` kapatılınca 1. ve 3. sayfalarda meal bölümü/kartları `0` oldu.
  - Konsol ve sayfa hatası yok.

## Doğrulama (Faz 14 & 15)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - 1. sayfada `JuzRose` (`44×44px`) `.mushaf-page` tezhip çerçevesi içinde (`x=349`), sol kenar gezinme oku (`x=312..356`, `y=428..472`) ile çakışmıyor; kullanılmayan dış negatif konum kaldırıldı.
  - `/sure/19` banner'ında Arapça sure adı alt kenarı ile Türkçe `<h2>` üst kenarı arasında `6px` ek boşluk uygulandı; çakışma yok.
  - Mushaf sayfası `padding-bottom` masaüstünde `44px`, mobilde `36px` ölçüldü (önceki 32px/24px üzerine +12px); 3. sayfada 15 satır korunuyor.
  - 1. ve 2. sayfalarda ızgara `8` satır: 1. sayfa `576×581px` tezhipli çerçeve içinde 36 token/7 ayet gülü, 2. sayfa 41 token/5 ayet gülü; `Satır Arası Meal` bölümü ve `article[data-meal-verse]` kartları `0`, Arapça punto `34.56px`, yatay taşma yok. 3. sayfada 15 satır ve 11 meal kartı korunuyor.
- Playwright + Chrome (390×844, mobil dokunmatik):
  - 1. ve 2. sayfada 8 satırlı özel çerçeve viewport'a sığıyor, punto `26.4px`, meal kartı yok, yatay taşma yok; 1. sayfada mobil `Cüz` etiketi görünür, alt dolgu `36px`.
  - Akış modunda `/sure/1` Türkçe meali (`Rahman ve Rahim`) göstermeye devam ediyor.
  - Konsol ve sayfa hatası yok.

## Doğrulama (Faz 13)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- `dist/manifest.webmanifest`: `display: standalone`, `orientation: any`, `start_url: /oku`, `scope: /` ve `any`/`maskable` 192/512 ikon setleri doğrulandı.
- Playwright + Chrome (1440×900) ve iOS UA (390×844):
  - `beforeinstallprompt` yokken öneri kartı görünmüyor; olay yakalandığında "Uygulamayı Cihaza Yükle" butonu görünüyor ve tıklanınca `prompt()` bir kez çağrılıp kart gizleniyor.
  - `appinstalled` olayı `localStorage.pwa_installed='true'` yazıyor ve kartı anında kaldırıyor; ayarlar yeniden açıldığında kart görünmüyor.
  - `pwa_installed='true'` önceden kayıtlıyken, `display-mode: standalone` veya iOS `navigator.standalone=true` iken kart kesinlikle render edilmiyor.
  - `getInstalledRelatedApps()` dolu sonuç döndürdüğünde `pwa_installed` işaretleniyor ve kart gizleniyor.
  - iOS Safari'de yalnızca "Paylaş (↑) > Ana Ekrana Ekle" yönergesi ve "Kapat / Bir daha gösterme" butonu görünüyor; tıklanınca `pwa_install_dismissed='true'` yazılıyor ve ayarlar yeniden açıldığında da gizli kalıyor. `beforeinstallprompt` varsa Android butonu iOS yönergesine öncelik veriyor.
  - Tüm senaryolarda konsol ve sayfa hatası yok.

## Doğrulama (Faz 12)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900):
  - `Dinle` düğmesiyle açılan player `position: fixed`, `right`/`bottom` 20px, 464px genişlik ve 16px köşe yarıçapıyla sağ alt köşede yüzer; `main` üst konumu değişmez, sayfa aşağı itilmez.
  - Konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844, mobil dokunmatik):
  - Üst bardaki katalog ve ses düğmeleri `display: none` (kullanılamaz durumda); ses kontrolü alt barın ortasındaki Play/Pause ile yapılır ve ince mini-bar alt barın 9px üzerinde açılır.
  - Mobil katalog çekmecesinin alt kenarı alt barın üst kenarıyla tam hizalı (`gap: 0`), alt bardaki Katalog düğmesiyle açılıp kapatılabilir; karartılmış alana dokunma ve sure seçimi çekmeceyi kapatır.
  - Yatay taşma 0; konsol ve sayfa hatası yok.

## Doğrulama (Faz 11)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900, 390×844 ve 320×720):
  - Mushaf 1, 2, 305 ve 604. sayfalarda sure başlığı Arapça adı ile Türkçe alt başlık arasında çakışma yok; 2/305/604. sayfalarda Arapça punktolar 23.2px (mobil) / 30.58px (masaüstü), yatay taşma yok.
  - Masaüstünde ve mobilde Arapça satır `line-height / font-size` oranı sırasıyla `2.1` ve `2.25`; ayet gülü rakam dolgusu `rgb(18, 63, 46)` ve 3 haneli numaralar `12.4px` ile ölçüldü.
  - Akış modunda `/sure/19` banner'ı: Arapça sure adı 36px (masaüstü) / 28px (mobil), Besmele 34.4px / 28px; Arapça–Türkçe başlık ve başlık–Besmele arası çakışma `0`, iki kenar süsü motifi görünür ve metinle çakışmıyor.
  - Üst bar alt başlığı `16. Cüz` (604 sayfa yok); katalogda `Kur'an Kataloğu` başlığı yok, sekmeler `Sureler / Cüzler / Sayfalar / Yer İmi` doğrudan görünür.
  - Tüm viewport'larda yatay taşma 0; konsol ve sayfa hatası yok.

## Doğrulama (Faz 10)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×900), 31 kontrolün tamamı geçti:
  - Katalog alt başlığı (`114 sure…`), statik `← sonraki · önceki →` metni ve `.page-controls` barı DOM’da yok; Hızlı Git formu katalogda değil, üst barın ortasında görünür.
  - Hızlı Git ile 2:255 seçildi → `/oku/sayfa/42`, rozet `42 / 604`; rozete tıklanıp popover’da `77` yazılıp Enter’a basıldı → `/oku/sayfa/77`, rozet `77 / 604`.
  - Masaüstü kenar okları görünür ve sol ok sonraki sayfa (77→78), sağ ok önceki sayfa (78→77); sol/sağ konum ve erişilebilir adlar doğrulandı.
  - Katalogdaki yer imi silme düğmesi “Bu yer imini silmek istediğinize emin misiniz?” onayını gösterdi; `Vazgeç` kaydı korudu, `Sil` blogu ve IndexedDB kaydını sildi (`remaining=0`).
  - Konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844, mobil dokunmatik):
  - Alt barda `Sonraki` solda `<` ikonuyla, `Önceki` sağda `>` ikonuyla; tıklamalarla 1→2 ve 2→1 geçişi doğrulandı.
  - Üst bardaki sayfa rozeti görünür; popover viewport içinde kaldı ve `10` yazıp Enter ile `/oku/sayfa/10` açıldı.
  - Yatay taşma yok; konsol ve sayfa hatası yok.
- Playwright + Chrome (320px): yatay taşma yok; konsol ve sayfa hatası yok. (1024, 1280, 1440 ve 768 px genişliklerde üst bar elemanları çakışmıyor.)

## Doğrulama (Faz 9)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi. Mevcut 9 `react(set-state-in-effect)` uyarısı bilinçli effect tabanlı veri yükleme noktalarından gelir; yeni uyarı/hata yoktur.
- Playwright + Chrome (1440×1000): 1., 2., 50. ve 604. sayfalarda `.mushaf-line-text` hesaplanan punto `31.68px`, `line-height` `66.528px` (2.1) ve kelime araları normal; satır içi kelimeler kopuk değil, akıcı blok halinde ortalı. 1. ve 2. sayfalar `mushaf-special-frame` içinde kalın/ortalı; yatay taşma yok.
- Playwright + Chrome (390×844): 1. ve 2. sayfalarda punto `25.6px`, 50. ve 604. sayfalarda `23.2px`, `line-height` 2.1; otomatik sığdırma ölçeği (0.73–0.93) sayesinde satırlar sayfa genişliğine sığıyor ve yatay taşma oluşmuyor.
- Playwright + Chrome (1280, 1024, 768, 360 px): tüm test sayfalarında yatay taşma 0; konsol ve sayfa hatası yok.
- Geliştirme sunucusu günlüğü: `7704975` sonrası tekrarlanan sayfa geçişleri, masaüstü/mobil viewport değişimleri ve font yüklemesi boyunca `ResizeObserver loop` hatası yok.

## Doğrulama (Faz 8)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 9 mevcut `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; yeni uyarı/hata yoktur. PWA 32 ön-önbellek girdisi üretti; `dist/manifest.webmanifest` içinde `start_url: /oku`, `display: standalone`, `orientation: any`, `scope: /` ve 192/512 + maskable 512 ikonları doğrulandı. `dist/sw.js` içinde `quran-audio-clips`, `quran-com-api`, `quranpedia-api`, `iqra-tafsir-api` ve `RangeRequestsPlugin` yer aldı.
- Playwright + Chrome (1440×900):
  - 1:1 Mushaf token'ına tıklanınca `[data-verse-sheet="1:1"]` açıldı; `copy`, `words`, `tafsir` aksiyonları göründü.
  - Kopyala panoya `Fâtiha, 1:1`, Arapça ayet ve Türkçe meali yazdı; `role="status"` bildirimi "Kopyalandı" oldu.
  - Kelime Sözlüğü 4 kelimeyi gösterdi: `بِسْمِ` + `bis'mi` + kök `سمو` + `adıyla`, `ٱللَّهِ` + `l-lahi` + `Allah'ın`, `ٱلرَّحْمَـٰنِ` + `l-raḥmāni` + kök `رحم` + `Rahman`; IndexedDB `verseWords['1:1']` kaydı `rootsLoaded: true` ve 4 kelimeyle yazıldı.
  - Tefsir paneli Türkçe Muhtasar Tefsir metnini gösterdi; IndexedDB `tafsirs['tr.mukhtasar:1']` 7 pasajla önbelleklendi; Esc paneli kapattı.
  - Akış modunda `/sure/1` üzerinde 1:2'ye sağ tık, 1:3'e tıklama paneli açtı.
  - Oynatılan 1:1 ve 1:2 sesleri `audioClips` IndexedDB tablosuna yazıldı; ayet geçişi ve ses etiketi (`Fâtiha · 1:1` → `1:2`) çalıştı; Service Worker önbellek listesi tüm yeni önbellekleri içerdi.
  - Çevrimdışı bırakılıp sayfa yenilendiğinde Mushaf 1. sayfa açıldı; kelime sözlüğü ve tefsir IndexedDB önbelleğinden, 1:1 sesi `audioClips` blob önbelleğinden oynatıldı (oynatıcı "Duraklat" durumuna geçti). Çevrimdışı 2. sayfaya geçiş önbellekten çalıştı; konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844, mobil dokunmatik):
  - Ayet token'ına dokunma paneli açtı; panel 390×327 px ölçüldü, yatay taşma yok, kelime sözlüğü yüklendi.
  - CDP dokunma basılı tutma (650 ms) 1:2 için paneli açtı ve parmak kalktıktan sonra panel açık kaldı; konsol ve sayfa hatası yok.

## Doğrulama (Faz 7)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 32 ön-önbellek girdisi, `dist/manifest.webmanifest` içinde `start_url: "/oku"` doğrulandı. 9 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; hata yoktur.
- Playwright + Chrome (1440×900):
  - `/oku` splash sonrası 1. sayfada açıldı; başlık `Fâtiha · 1. Sayfa`, Home bağlantısı yok, alt barda sure tekrarı yok, yatay taşma yok.
  - Katalogdan 2:255 hızlı git → `/oku/sayfa/42`, ayet vurgulandı; katalog içinde `X` yok, üst bar katalog düğmesiyle kapanıp açıldı.
  - Ayarlar modalında Açık tema, Koyu tema, Otomatik, Hafız, defter yazı tipi, meal, tilavet takibi (varsayılan açık) ve Google Drive yedek durumu göründü; koyu tema `data-theme="dark"` ve koyu gövde rengiyle uygulandı, Esc ile kapandı.
  - Audio şeridi 49px yüksekliğinde; hafız/takip kontrolleri panelde yok. 1:1 oynatıldıktan sonra sayfa 2'ye geçilince ses belleği sıfırlandı ve Play 2:1 (`002001.mp3`) ile başladı.
  - Tema, defter fontu ve takip tercihi sayfa yenilenmesinden sonra IndexedDB'den korundu; standalone ortamda `/` doğrudan okuyucuyu açtı.
- Playwright + Chrome (390×844, mobil):
  - Yatay taşma yok; eski üst sekmeler yok, mobil alt bar görünür. Sonraki sayfa → `/oku/sayfa/2`, katalog alt bar/üst bar düğmesiyle açılıp kapandı, Defter ↔ Mushaf geçişi çalıştı; defter font seçici panelde değil ayarlarda.
  - Ayarlar alt sayfası ekrana sığdı; alt bardan oynatma başladı; konsol ve sayfa hatası yok.
  - 320px genişlikte başlık tek satırda kesilmeden sığdı, yatay taşma yok.
- Playwright + Chrome (844×390, yatay): üst bar 37px ölçüldü; 3,2 sn sonra kontroller otomatik gizlendi, dokununca göründü, kaydırınca tekrar gizlendi.

## Doğrulama (Faz 6)

- `npm run quran:generate`: 604 sayfanın tamamı Quran.com API v4 `words` verisiyle doğrulandı; her sayfa 15 satırlık `l` alanına sahip, sayfa ayet kapsamı birebir eşleşti (`public/quran` ~9,8 MB).
- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 32 ön-önbellek girdisi. 8 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; hata yoktur.
- Playwright + Chrome (1440×900):
  - 1. sayfada 15 satırlık grid (1 sure başlığı + 14 satır yuvası), 2. sayfada 3. satırda 2:1 ve 2 satır yüksekliğinde Bakara başlığı + besmele, 604. sayfada İhlâs/Felak/Nâs olmak üzere 3 sure başlığı doğrulandı; 1, 2, 50 ve 604. sayfalarda satır taşması/başlık kaybı yok.
  - 286 (3 haneli) ayet gülü SVG metni merkezde (`cx≈cy≈22`) ve iç çembere sığar ölçüldü; 1/2/3 haneli gül boyutları orantılı.
  - Alt bar butonları: solda `Sonraki`, sağda `Önceki`; 1. sayfada Önceki devre dışı, tıklamalarla 1→2→1 geçişi doğrulandı. Sayfa göstergesi `1 / 604` tek font, 700 ağırlık ve `tabular-nums` ile ölçüldü.
  - Akış modunda `/sure/2` üzerinde 47 sayfa ayracı (`3. Sayfa`, `4. Sayfa`, …) oluştu.
  - Masaüstü split-pane tutamacı sürüklenerek defter 368px → 458px genişletildi ve `localStorage`'a kaydedildi.
  - Defter gelişmiş Enter testi: alt satırlara `ALT1`, `ALT2` yazıldıktan sonra ilk satırdaki `ABCD` metninin ortasında Enter ile `AB | CD` bölündü ve mevcut alt satırlar korunarak `AB`, `CD`, `ALT1`, `ALT2` elde edildi; yeni satırda imleç 0 konumunda; sayfa yenilendikten sonra IndexedDB'den aynı 4 satır geri yüklendi.
  - Konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844, mobil): yatay sayfa taşması yok, 1. sayfa satırları sığıyor; CDP dokunma hareketiyle soldan sağa swipe 1→2, sağdan sola swipe 2→1 geçişi doğrulandı; konsol ve sayfa hatası yok.

## Doğrulama (Faz 5)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 32 ön-önbellek girdisi. 8 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; hata yoktur.
- Playwright + Chrome (1440×900, Google uçları sayfa düzeyinde taklit edilerek; gerçek Google istemci kimliği yerine test kimliğiyle ayrı önizleme derlemesi):
  - Yeni cihazda `/oku` sayfa 1'de açıldı; bulut panelindeki "Google ile giriş yap" ile sahte GIS token akışı ve `userinfo` çağrısı çalıştı.
  - Drive'daki uzak yedek (50. sayfa notu, yer imi ve okuma konumu) indirilip yerel verilerle birleştirildi; uygulama `/oku/sayfa/50` sayfasına geçti, panelde hesap ve son yedek zamanı göründü, yüklenen yedekte uzak okuma konumu, not ve yer imi korundu.
  - Uzak biçimlendirmeli not `RichText` ile `<strong>` olarak ve uzak yer imi katalogdaki "Yer İmi" sekmesinde görüntülendi.
  - Defter satırına yazı yazılınca debounce sonrası otomatik Drive yüklemesi tetiklendi; yeni not uzak notu silmeden yedeğe eklendi. Yer imi silinince yedekten kaldırıldı ve `tombstones.bookmarks` kaydı yüklendi.
  - Sayfa yenilendiğinde oturum `sessionStorage`'dan geri yüklendi, yeni token isteği olmadan veriler korundu; çıkışta jeton revoke edildi, oturum temizlendi ve yerel notlar yerinde kaldı.
  - Konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844, mobil): bulut paneli viewport'a sığdı, yatay taşma olmadı, giriş akışı tamamlandı; konsol ve sayfa hatası yok.
- Yapılandırılmamış derleme (`VITE_GOOGLE_CLIENT_ID` boş): panel "Google girişi bu kurulumda yapılandırılmamış." bilgisini gösterdi, giriş düğmesi çıkmadı; yerel okuyucu hatasız çalıştı.
- Regresyon: yerel okuma konumu (`ArrowLeft` ile 2. sayfaya geçip `/oku`'ya dönüş) hâlâ kaydedilip geri yüklendi. Not: Canlı Google girişi için Google Cloud Console'da OAuth istemci kimliği ve yetkili JavaScript kaynağı tanımlanıp `VITE_GOOGLE_CLIENT_ID` verilmelidir; depoda gerçek kimlik bilgisi yoktur.

## Doğrulama (Faz 4)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 32 ön-önbellek girdisi. 7 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; hata yoktur.
- Playwright + Chrome (1440×900):
  - "Dinle" paneli açıldı; varsayılan hafız `alafasy` doğrulandı. Oynat ile `https://everyayah.com/data/Alafasy_128kbps/001001.mp3` istendi, 1:1 ayeti `data-playing="true"` ile vurgulandı ve panel "Fâtiha · 1:1" gösterdi.
  - "Sonraki ayet" 1:2'ye geçti; 1:2 sesi bitince otomatik olarak 1:3'e geçti. Oynarken hafız Südeys'e çevrildi ve 001003 için `Abdurrahmaan_As-Sudais_192kbps` isteği doğrulandı.
  - 1:3'ten 2:1'e ilerlenince Mushaf otomatik olarak `/oku/sayfa/2` sayfasına geçti ve 2:1 vurgulandı; duraklatma çalıştı.
  - Çevrimdışı bırakılınca panelde bağlantı uyarısı göründü, oynatma denemesinde "Seslendirme için internet bağlantısı gerekiyor." bildirimi çıktı; bağlantı dönünce uyarı kalktı. Yeniden yüklemede hafız tercihi (`sudais`) korundu.
  - Kesintisiz akışta `/sure/1` üzerinde 1:1 → 1:2 geçişinde aktif ayet görünüme kaydırıldı. Konsol ve sayfa hatası yok.
- Playwright + Chrome (390×844): oynatıcı paneli ekran genişliğine sığdı, yatay taşma olmadı, oynat/duraklat çalıştı; konsol ve sayfa hatası yok.

## Doğrulama (Faz 3 & 3.1)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 32 ön-önbellek girdisi. Yeni 3 `react(set-state-in-effect)` uyarısı bilinçli veri yükleme/başlatma etkilerinden gelir; hata yoktur.
- Playwright + Chrome (1440×900):
  - Defter satırına tıklayınca input odaklandı; `*kalın* ve ==fosforlu== ve _italik_ ve ~çizili~ ve \`kod\`` satırı blur sonrası `<strong>`, `<mark>`, `<em>`, `<del>`, `<code>` olarak render edildi; satır yüksekliği 32px sabit kaldı.
  - Enter sonrası bir alt satıra odak geçti; `Meta+B` seçili metni `*kelime*` olarak sardı ve blur'da kalın render edildi; sayfa yenilendikten sonra notlar IndexedDB'den geri yüklendi.
  - Caveat → Architects Daughter font geçişi hesaplanan `font-family` değerinde doğrulandı ve ayar kalıcı oldu.
  - Defter satırı ve ayet için özel adlı yer imleri eklendi; 2. sayfaya geçilip "Yer İmi" sekmesinden satır yer imi tıklanınca `/oku/sayfa/1`'e dönüldü ve satır `notebook-line-flash` ile vurgulandı; ayet yer imi tıklanınca ilgili sayfa ve ayet vurgusu (`bg-gold-200/35`) doğrulandı; silme 2 → 1 kayda düştü.
- Playwright + Chrome (390×844):
  - `Mushaf` / `Defter` sekmeleri görünür; Defter sekmesinde satır düzenleme, Enter ile alt satıra geçiş ve blur kaydı çalıştı; yatay taşma yok.
  - Katalogdan satır yer imine tıklanınca mobilde Defter sekmesi açıldı ve satır görünür oldu.
  - Konsol ve sayfa hatası yok.

## Doğrulama (Ara Görev — Domain Güncellemesi)

- `npm run seo:generate`: 116 URL'in tamamı `https://defter.farukozdemir.com` altında üretildi; `robots.txt` `Sitemap` satırı güncellendi.
- `index.html` canonical, `og:url`, `og:image`, Twitter görseli ve JSON-LD `WebSite` / `WebApplication` adresleri güncellendi; JSON-LD geçerli olarak ayrıştırıldı.
- `public/llms.txt`, `public/llms-full.txt` ve `public/auth.html` bağlantıları güncellendi; eski `mushafnotes.vercel.app` referansı kalmadı.
- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; üretilen `dist/manifest.webmanifest` içinde `start_url: "/"` ve `scope: "/"` doğrulandı.
- `.env.example` (`VITE_APP_URL`, `VITE_GOOGLE_CLIENT_ID` şablonları) oluşturuldu.

## Doğrulama (Faz 2)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; 32 PWA ön-önbellek girdisi (`quran/meta.json` dahil).
- `npm run quran:generate`: 604 sayfa ve 6236 ayet doğrulandı; sure başlarında besmele öneki temizliği kontrol edildi (1, 2, 9, 27. sureler).
- Playwright + Chrome (1440 ve 390 px):
  - `/oku` → `/oku/sayfa/1`; `ArrowLeft` ile 2. sayfa; `ArrowRight` ve sayfa butonlarıyla önceki/sonraki; 604. sayfada sonraki devre dışı.
  - Meal aç/kapa, 50. sayfaya sure kataloğundan geçiş, 30. cüz ve sayfa arama ile 250. sayfaya geçiş.
  - Mod değişimi (`/oku/sayfa/50` → `/sure/3`), sonsuz akışta sonraki sure yükleme, katalogdan Yâsîn'e geçiş, mobil çekmece aç/kapa ve sure seçimi.
  - Masaüstü katalog daraltma; mobilde 390 px'te yatay taşma yok; konsol hatası yok; okuyucuda tek `<h1>`.
  - `/sure/36` doğrudan rota, son okunan sayfanın `/oku` açılışında geri yüklenmesi ve çevrimdışı yeniden yüklemede ziyaret edilen sayfanın açılması doğrulandı.
- Not: oxlint yalnızca bilinçli effect tabanlı veri yükleme/başlatma noktalarında 3 `react(set-state-in-effect)` uyarısı verir; hata yoktur.

## Doğrulama (Faz 1)

- `npm run check` (oxlint + `tsc -b` + `vite build`): başarılı; PWA 31 ön-önbellek girdisi üretti.
- Playwright + Chrome ile 360, 390, 768, 1024 ve 1440 px genişliklerde yatay taşma yok; konsol hatası yok; tek `<h1>`.
- Service worker kurulumu ve çevrimdışı yeniden yükleme testi: uygulama kabuğu ve içerik çevrimdışı açıldı.
- Mobil menü aç/kapat ve bağlantıyla kapanma testi: başarılı.
- `auth.html` 1280 ve 390 px genişlikte taşmasız; iç bağlantılar 200 döndü.
- Lighthouse (yerel önizleme): Accessibility 100, Best Practices 100, SEO 100; itiraz (failure) yok.
- Üretim bağımlılıkları `npm audit --omit=dev`: 0 güvenlik açığı. (Geliştirme bağımlılığı `vite-plugin-pwa > workbox-build > glob/minimatch` zincirinde 4 orta seviye uyarı; üretim çıktısını etkilemez, zorlayıcı sürüm düşürmesi yapılmadı.)

## Commit Geçmişi

### 2026-12-16 — Faz 33 tamamlandı

`git log --oneline` (Faz 33 özellik commit'i sonrası):

```text
f64c596 feat: standardize Turkish surah names and smart search normalization
4aab803 fix: improve dark mode verse highlight contrast
7226871 docs: record phase 31 progress and verification
53a745b fix: align basmala inside mid-page surah heading frames
```

- **f64c596** — `public/quran/meta.json` ve `surahs/*.json` içindeki 114 surenin Türkçe adlarından `â/î/û/Â/Î/Û` karakterleri standart Türk alfabesine dönüştürüldü (`Fatiha`, `Al-i İmran`, `Nisa`, `Maide`, `En'am`, `A'raf`, `Enfal`, `Yunus` vb.); `scripts/generate-quran-data.mjs` aynı dönüşümü üretim sırasında uygulayacak şekilde güncellendi. Ortak `src/lib/search.ts` modülüne `normalizeTurkishSearch` (`toLocaleLowerCase('tr-TR')`, şapka ve `'`, `’`, `-` temizliği) eklendi ve Fihrist filtrelerinde kullanıldı; `formatLastReadLocation` eski kayıtlardaki şapkalı sure adlarını `normalizeSurahName` ile dönüştürdü; ana sayfa önizlemesindeki `Fâtiha` → `Fatiha` yapıldı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 32 tamamlandı

`git log --oneline` (Faz 32 özellik commit'i sonrası):

```text
4aab803 fix: improve dark mode verse highlight contrast
7226871 docs: record phase 31 progress and verification
53a745b fix: align basmala inside mid-page surah heading frames
```

- **4aab803** — `data-theme="dark"` için `dark:` varyantı, Mushaf kelime kutucukları ve Akış/Mushaf ayet vurgularında koyu zümrüt/altın yarı saydam zemin + amber halka, Arapça metinde opak `#f5f0e6`; `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 31 tamamlandı

`git log --oneline` (Faz 31 özellik commit'i sonrası):

```text
53a745b fix: align basmala inside mid-page surah heading frames
c4f0ed5 docs: record phase 30 progress and verification
8656de9 fix: contain basmala in surah banner and align iOS PWA safe area
```

- **53a745b** — `MushafSurahHeading` dikey/yatay banner alt dolgularının artırılması, Besmele satırına `line-height: 2.1` + alt pay + `overflow: visible` verilmesi, yatay banner'da `truncate` yerine sarmalı düzen ve `SurahBanner` çerçeve/Besmele alt boşluklarının genişletilmesi; `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 30 tamamlandı

`git log --oneline` (Faz 30 özellik commit'i sonrası):

```text
8656de9 fix: contain basmala in surah banner and align iOS PWA safe area
6e26b6b docs: record phase 29 progress and verification
90a0dae feat: auto-name note bookmarks and allow inline bookmark rename
```

- **8656de9** — `SurahBanner` çerçevesinin esnek yüksekliğe alınması, alt dolgu ve Besmele satır yüksekliğinin artırılmasıyla Besmele taşmasının giderilmesi; iOS PWA durum çubuğu meta etiketleri, temaya göre dinamik `theme-color` renkleri (`#f6f2e6` / `#111a16`), `viewport-fit=cover` ve üst barlarda `pt-[env(safe-area-inset-top)]` güvenli alan uyumu; `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 28 tamamlandı

`git log --oneline` (Faz 28 özellik commit'i sonrası):

```text
0cec71c fix: refine verse bookmarks, prayer UI and mobile notebook
cd6b5d9 fix: allow self geolocation and sensors in permissions policy
3fae8e5 docs: record phase 27 progress and verification
```

- **0cec71c** — Yer imli ayetlerin Mushaf gülü ve satır arası meal listesinde kırmızı ikonla işaretlenmesi, Namaz Vakitleri aktif satır rozetinin kaldırılması, Namaz Vakitleri/Kıble Pusulası erişiminin Ayarlar'dan çıkarılıp yalnızca Fihrist'te bırakılması, defter satır numarasıyla yer imi ekleme/kaldırma ve kırmızı satır işareti, mobil yatayda üst bar namaz vakit adı + sembolünün gösterilmesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 27 tamamlandı

`git log --oneline` (Faz 27 özellik commit'i sonrası):

```text
fca018e fix: gate qibla permissions and harden cross-device continue reading
964fd25 feat: add local prayer times with Diyanet method and live countdown
b6b6f5b feat: add cross-device lastRead continuation banner
```

- **fca018e** — Kıble Pusulası'nda otomatik `useEffect` konum isteğinin kaldırılması, “Konum ve Pusula İzni Ver” `onClick` akışında geolocation + iOS `requestPermission` çağrısı ve izin reddinde Türkiye/Dünya şehir seçici; `lastRead.updatedAt` yalnızca kullanıcı kaynaklı sayfa/ayet değişimlerinde güncellenecek ve `ScrollReader` programatik kaydırmaları yok sayacak şekilde sıkılaştırılması; 30 saniyelik Drive `lastRead` kontrolü ve bulut panelinde “Şimdi Eşitle” sonrası uzak konum kontrolü.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 14 & 15 tamamlandı

`git log --oneline` (Faz 15 özellik commit'i sonrası):

```text
b59799b fix: render fatiha and baqarah pages with ornate 8-line Mushaf layout
35da831 fix: polish page 1 juz badge, surah banner spacing and page padding
311b4bf docs: record phase 13 progress and verification
```

- **35da831** — Juz rozetinin tezhip çerçevesindeki sayfa başlık satırına alınması, `SurahBanner`/`MushafSurahHeading` dikey boşluğu ve Mushaf sayfası alt dolgusunun `12px` artırılması.
- **b59799b** — Fâtiha ve Bakara sayfalarında Mushaf modunda meal bölümünün gizlenmesi, özel sayfalarda 8 satırlı ızgara, tezhipli çift çerçeve, dolgun ortalı Arapça punto ve koyu tema çerçeve güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 1 tamamlandı

`git log --oneline` (Faz 1 özellik commit'i sonrası):

```text
7fbe3c9 feat: complete phase 1 foundation with PWA and SEO
```

- **7fbe3c9** — Vite + React + TypeScript + Tailwind + PWA kurulumu, açık Mushaf SVG favicon ve PNG ikon seti, animasyonlu Splash, ana sayfa kabuğu, `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `auth.html`, Vercel yapılandırması ve doğrulama.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 2 tamamlandı

`git log --oneline` (Faz 2 özellik commit'i sonrası):

```text
e386fee feat: add Quran data layer and Mushaf reader
4b50557 docs: record phase 1 progress and verification
7fbe3c9 feat: complete phase 1 foundation with PWA and SEO
```

- **e386fee** — Dexie.js şeması, Kur'an veri üreticisi ve statik sayfa/sure parçaları, Mushaf ve kesintisiz akış okuyucuları, aranabilir katalog, süslemeler, sayfa/kaydırma kontrolleri, URL senkronizasyonu, PWA veri önbelleği, ana sayfa bağlantıları ve README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Canlı domain güncellemesi (`defter.farukozdemir.com`)

```text
cdf5f6a chore: switch canonical domain to defter.farukozdemir.com
80ad81c docs: record phase 2 progress and verification
```

- **cdf5f6a** — `site.config.json`, `index.html` (canonical, OG, Twitter, JSON-LD), `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, `public/llms-full.txt`, `public/auth.html`, `.env.example` ve README adres güncellemeleri.
- Bu ilerleme güncellemesi ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 3 & 3.1 tamamlandı

`git log --oneline` (Faz 3 özellik commit'i sonrası):

```text
6ee845d feat: add lined notebook, inline formatting and bookmarks
3975b80 docs: record domain update and verification
cdf5f6a chore: switch canonical domain to defter.farukozdemir.com
80ad81c docs: record phase 2 progress and verification
e386fee feat: add Quran data layer and Mushaf reader
```

- **6ee845d** — Çizgili defter paneli ve mobil sekmeler, satır odaklı düzenleyici, font seçici, IndexedDB not kaydı, ayet/satır yer imleri ve katalog listesi, satır içi biçimlendirme ayrıştırıcısı ve kısayolları, README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 4 tamamlandı

`git log --oneline` (Faz 4 özellik commit'i sonrası):

```text
d74e83f feat: add verse audio player with reciter sync and follow
4a9aa5b docs: record phase 3 progress and verification
6ee845d feat: add lined notebook, inline formatting and bookmarks
3975b80 docs: record domain update and verification
cdf5f6a chore: switch canonical domain to defter.farukozdemir.com
```

- **d74e83f** — `src/audio/reciters.ts` (6 hafız + EveryAyah URL üretimi + komşu ayet hesabı), `useQuranAudio` ses motoru (otomatik ayet/sure geçişi, hız, seek, çevrimiçi/çevrimdışı yönetimi), `AudioPanel` oynatıcı paneli, üst bar "Dinle" düğmesi, `VerseView` çalan ayet vurgusu, Mushaf/akış otomatik takibi ve `reciterId` ayar kalıcılığı, README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 5 tamamlandı

`git log --oneline` (Faz 5 özellik commit'i sonrası):

```text
aca8e81 feat: add Google Drive backup and cloud sync
1552189 docs: record phase 4 progress and verification
d74e83f feat: add verse audio player with reciter sync and follow
4a9aa5b docs: record phase 3 progress and verification
6ee845d feat: add lined notebook, inline formatting and bookmarks
```

- **aca8e81** — `src/cloud/googleAuth.ts` (GIS OAuth token istemcisi, userinfo, oturum saklama, revoke), `src/cloud/drive.ts` (`appDataFolder` dosya arama/oluşturma/indirme/yükleme), `src/cloud/backup.ts` (not/yer imi/okuma konumu birleştirme + tombstone'lar), `src/cloud/syncEngine.ts` (otomatik/debounce eşitleme, oturum geri yükleme, çevrimdışı yönetimi), `src/cloud/useCloudSync.ts`, `src/cloud/CloudPanel.tsx`, üst bar "Yedek" düğmesi, Dexie v2 `tombstones` şeması, `useBookmarks`/`usePageNotes` uzak yenileme, `ReaderApp` son kalınan sayfaya yönlendirme ve kullanıcı kaynaklı konum kaydı, `ScrollReader` kullanıcı kaydırma ayrımı ve README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 6 tamamlandı

`git log --oneline` (Faz 6 özellik commit'i sonrası):

```text
c1382e7 feat: add 15-line Mushaf layout and notebook split improvements
2d78caa docs: record phase 5 progress and verification
aca8e81 feat: add Google Drive backup and cloud sync
1552189 docs: record phase 4 progress and verification
d74e83f feat: add verse audio player with reciter sync and follow
```

- **c1382e7** — Quran.com `by_page` satır verisiyle 604 sayfa 15 satırlık Mushaf düzeni (`public/quran/pages/*.json` `l` alanı, `MushafLines`), ayet gülü SVG hizalama ve sayfa göstergesi düzeltmeleri, RTL sayfa butonları + mobil swipe, akış modunda sayfa ayraçları, sürüklenebilir split-pane ve gelişmiş Enter satır bölme/kaydırma davranışı (`replacePageNotes`).
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 7 tamamlandı

`git log --oneline` (Faz 7 özellik commit'i sonrası):

```text
a188cf9 feat: simplify reader UI with settings, themes and mobile controls
5197d97 docs: record phase 6 progress and verification
c1382e7 feat: add 15-line Mushaf layout and notebook split improvements
2d78caa docs: record phase 5 progress and verification
aca8e81 feat: add Google Drive backup and cloud sync
```

- **a188cf9** — `start_url: /oku` ve standalone doğrudan açılış, sadeleşen üst/alt bar, katalog sabitleme ve `CatalogQuickJump`, `SettingsPanel` + `useTheme` ile 3 temalı ayar sistemi, kompakt `AudioPanel`, `useQuranAudio.reset()` ile navigasyon sıfırlama, `MobileBottomBar` ve yatay immersive mod CSS/JS davranışı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 8 tamamlandı

`git log --oneline` (Faz 8 özellik commit'i sonrası):

```text
cbd369f feat: add verse actions, word dictionary, tafsir and offline caching
9e58fd1 docs: record phase 7 progress and verification
a188cf9 feat: simplify reader UI with settings, themes and mobile controls
5197d97 docs: record phase 6 progress and verification
c1382e7 feat: add 15-line Mushaf layout and notebook split improvements
```

- **cbd369f** — Ayet etkileşim paneli (`VerseActionSheet`, `useVerseTap`), kopyalama yardımcısı, Quran.com API v4 + Quranic Arabic Corpus tabanlı kelime sözlüğü, Iqra API tabanlı Türkçe tefsir, Dexie v3 `verseWords`/`tafsirs`/`audioClips` tabloları, IndexedDB ses önbelleğiyle çevrimdışı tilavet, Workbox ses ve API çalışma zamanı önbellekleri, çevrimdışı komşu sayfa ön yükleme koruması ve dokümantasyon güncellemeleri.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 9 tamamlandı

`git log --oneline` (Faz 9 özellik commit'i sonrası):

```text
aeeb03e fix: improve Mushaf line typography and natural word flow
fbea5d4 docs: record phase 8 progress and verification
cbd369f feat: add verse actions, word dictionary, tafsir and offline caching
9e58fd1 docs: record phase 7 progress and verification
a188cf9 feat: simplify reader UI with settings, themes and mobile controls
```

- **aeeb03e** — `MushafLines` satırlarında kelimeleri sayfa genişliğine yayan hizalama kaldırıldı; doğal RTL Arapça akış, normal kelime boşluğu, büyütülmüş punto (`clamp` masaüstü/mobil), `line-height: 2.1`, otomatik satır sığdırma ölçeği ve 1./2. sayfalara özel süslü çerçeveli ortalı düzen eklendi; `index.css` ve `MushafPage` genişlik/padding ayarları güncellendi.
- **7704975** — Satır sığdırma ölçümü yalnızca genişlik değişiminde çalışacak ve `requestAnimationFrame` ile ResizeObserver döngüsü dışına ertelenecek şekilde düzeltildi; geliştirme sunucusundaki `ResizeObserver loop completed with undelivered notifications` hatası giderildi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 10 tamamlandı

`git log --oneline` (Faz 10 özellik commit'i sonrası):

```text
d5c67b9 feat: simplify reader navigation and add page jump controls
b4d96fd docs: record ResizeObserver fix in phase 9 progress
7704975 fix: defer Mushaf line fit measurement outside ResizeObserver cycle
0a0e62d docs: record phase 9 progress and verification
aeeb03e fix: improve Mushaf line typography and natural word flow
```

- **d5c67b9** — Katalog alt başlığı ve sayfa altı statik gezinme alanının kaldırılması, büyük `PageControls` barının yerine yüzen `MushafEdgeNav` kenar okları, tıklanabilir `PageJumpBadge` ve sayfa atlama popover’ı, üst bar ortasında `HeaderQuickJump` (katalogdaki `CatalogQuickJump` kaldırıldı), mobil alt barda RTL yön düzeltmesi, yer imi silme için satır içi `Sil / Vazgeç` onayı, README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 13 tamamlandı

`git log --oneline` (Faz 13 özellik commit'i sonrası):

```text
3fb965f feat: add smart PWA install prompt to settings
6397d7f docs: record phase 12 progress and verification
a7858f4 fix: float desktop player and refine mobile catalog drawer
e5fa01b docs: record phase 11 progress and verification
0f814a6 fix: refine surah banners, mobile arabic spacing and header cleanup
```

- **3fb965f** — `src/pwa/installPrompt.ts` (standalone algısı, `beforeinstallprompt`/`appinstalled` dinleyicileri, `pwa_installed`/`pwa_install_dismissed` kalıcı hafızası, `getInstalledRelatedApps()` kontrolü), `usePwaInstall` hook'u, `PwaInstallCard` bileşeni ve `SettingsPanel` içine yerleştirilmesi, `main.tsx` başlangıç kaydı, README güncellemesi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 12 tamamlandı

`git log --oneline` (Faz 12 özellik commit'i sonrası):

```text
a7858f4 fix: float desktop player and refine mobile catalog drawer
e5fa01b docs: record phase 11 progress and verification
0f814a6 fix: refine surah banners, mobile arabic spacing and header cleanup
27143d5 docs: record phase 10 progress and verification
d5c67b9 feat: simplify reader navigation and add page jump controls
```

- **a7858f4** — `AudioPanel` sağ alt yüzen kompakt karta dönüştürüldü (mobilde alt bar üzerinde), mobil üst bardan katalog ve ses düğmeleri kaldırıldı, alt bar Play/Pause mini-barı açacak şekilde bağlandı, mobil katalog çekmecesi alt navigasyon barının üzerine hizalandı; README güncellendi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-15 — Faz 11 tamamlandı

`git log --oneline` (Faz 11 özellik commit'i sonrası):

```text
0f814a6 fix: refine surah banners, mobile arabic spacing and header cleanup
27143d5 docs: record phase 10 progress and verification
d5c67b9 feat: simplify reader navigation and add page jump controls
b4d96fd docs: record ResizeObserver fix in phase 9 progress
7704975 fix: defer Mushaf line fit measurement outside ResizeObserver cycle
```

- **0f814a6** — `SurahBanner` ve `MushafSurahHeading` çakışma/punto/boşluk ve kenar süsü motifleri, mobil `line-height: 2.25`, `AyahRose` yüksek kontrastlı koyu zümrüt rakamlar, üst bardan `604 sayfa` ifadesinin ve katalogdan `Kur'an Kataloğu` başlığının kaldırılması.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 20 tamamlandı

`git log --oneline` (Faz 20 özellik commit'i sonrası):

```text
3699983 fix: unify mobile audio controls and add dismissible now playing strip
f74a4c4 fix: polish meal header, landscape bars and flow dividers
267daf0 feat: add 4-action verse sheet bookmarks and PWA auto-update
4e2b88e feat: dock compact audio player under desktop notebook
4ecd5be fix: show meal block under ornate Mushaf pages 1 and 2
```

- **3699983** — Mobil alt bar merkezindeki ana düğmenin aktif ses durumuna bağlanması ve dairesel ilerleme halkası, yüzen oynatıcı şeridinden ikinci Play/Pause'un kaldırılıp `×` ve aşağı kaydırma ile durdurup kapatma, yatay kompakt mod uyumu, şerit açıkken dinamik içerik alt dolgusu ve Faz 20 doğrulama kayıtları.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 21 tamamlandı

`git log --oneline` (Faz 21 özellik commit'i sonrası):

```text
006d11b fix: integrate mobile landscape player into bottom bar
3764537 docs: record phase 20 progress and verification
3699983 fix: unify mobile audio controls and add dismissible now playing strip
f74a4c4 fix: polish meal header, landscape bars and flow dividers
267daf0 feat: add 4-action verse sheet bookmarks and PWA auto-update
```

- **006d11b** — Dokunmatik/kısa ekran algısıyla mobil kontrol barının masaüstü düzenine düşmesinin engellenmesi, yatayda üst bar katalog düğmesi ve mod etiketlerinin gizlenmesi, `PageJumpBadge`'in tek satıra sabitlenmesi, mobil/tablet yatay modda yüzen oynatıcının kaldırılıp tüm ses ve sayfa kontrollerinin alt bar ortasına entegre edilmesi, oynatma ikonu ve ilerleme halkasının görünürlük düzeltmesi, dikey/yatay otomatik geçiş ve doğrulama kayıtları.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 22 tamamlandı

`git log --oneline` (Faz 22 özellik commit'i sonrası):

```text
9219be1 fix: align mobile landscape bottom bar into three groups
b4f939a docs: record phase 21 progress and verification
006d11b fix: integrate mobile landscape player into bottom bar
3764537 docs: record phase 20 progress and verification
3699983 fix: unify mobile audio controls and add dismissible now playing strip
```

- **9219be1** — Mobil yatay alt barın `justify-between` ile 3 gruba ayrılması (`Katalog` + `< Sonraki` / tek kompakt player kapsülü / `Önceki >` + `Defter`), orta kapsülde `|<` · Play/Pause · `>|` · ayet etiketi · hız seçici · koşullu `×` düzeni, ses aktif değilken `×` gizlenmesi, 40px kompakt bar uyumu ve Faz 22 doğrulama kayıtları.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Mobil katalog butonu etiketi

- Mobil alt kontrol barındaki (dikey ve yatay görünüm) `Katalog` buton etiketi `Fihrist` olarak değiştirildi (`src/reader/MobileBottomBar.tsx`).

### 2026-12-16 — Faz 29 tamamlandı

`git log --oneline` (Faz 29 özellik commit'i sonrası):

```text
90a0dae feat: auto-name note bookmarks and allow inline bookmark rename
a80def4 docs: record phase 28 progress and verification
0cec71c fix: refine verse bookmarks, prayer UI and mobile notebook
cd6b5d9 fix: allow self geolocation and sensors in permissions policy
```

- **90a0dae** — Defter satır numarasından yer imi ekleme tek dokunuşta ve isim penceresi açmadan sürer; `createLineBookmarkName` (`src/notebook/formatting.ts`) satır metnindeki satır içi markdown işaretlerini ve baş/son boşlukları temizleyip en fazla 60 karakterlik otomatik ad üretir, boş satırda `Sayfa {page} · Satır {line}` varsayılanına düşer. Fihrist'teki **Yer İmi** sekmesinde tüm ayet ve defter satırı yer imlerine kalem ikonlu düzenleme düğmesi eklendi; tıklanınca mevcut ad seçili satır içi metin kutusu açılır, `Enter` veya onay ikonu `updateBookmark` ile adı IndexedDB'ye kaydedip Google Drive senkronizasyonuna yansıtır, `Escape` veya iptal ikonu değişikliği geri alır. README güncellendi; `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Fihrist arama girdisinde tarayıcı otomatik tamamlama kapatıldı

- Fihrist/katalog arama `<input>` öğesine `name="fihrist-filter-q"`, `autoComplete="new-password"`, `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}` ve `aria-autocomplete="none"` nitelikleri eklendi; tarayıcının kişi rehberi ve form geçmişi öneri listesi tamamen kapatıldı (`src/reader/CatalogSidebar.tsx`).
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-16 — Faz 34 tamamlandı

`git log --oneline` (Faz 34 özellik commit'i sonrası):

```text
f27a5ce fix: prevent mushaf highlight boxes from overlapping lines
6b874b6 docs: record fihrist search autocomplete fix
cb8349e fix: disable browser autofill suggestions on search input
7fa5fb6 docs: record phase 33 progress and verification
```

- **f27a5ce** — Mushaf kelime vurgusu `MushafLines` içinde `inline-block` + `py-[1px]` + `leading-normal` + `rounded-sm` ile satır yüksekliği içine alındı; tekil `border`/`ring`/`box-shadow` çerçeveleri kaldırılıp açık temada `bg-emerald-600/12`, koyu temada `bg-emerald-800/35` yumuşak zemin kullanıldı. Eski CSS vurgu zemin/gölge kuralları temizlendi, koyu temada metin rengi ve opaklığı korundu; `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-17 — Faz 35 satır yaslama değişikliği geri alındı

- Faz 35 kapsamındaki **ec53069** (`feat: justify Mushaf lines edge to edge`) ve buna ait **dffeb60** (`docs: record phase 35 progress and verification`) commit'leri `git revert` ile geri alındı; `src/index.css`, `src/reader/MushafLines.tsx` ve `src/reader/MushafPage.tsx` Faz 34'teki haline döndü.
- Bu geri alma notu ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-17 — Faz 36 tamamlandı

`git log --oneline` (Faz 36 özellik commit'i sonrası):

```text
b19dd86 feat: color Lafzatullah words and waqf marks safely
de92cb9 docs: record phase 35 rollback
823e997 Revert "feat: justify Mushaf lines edge to edge"
19ddb5f Revert "docs: record phase 35 progress and verification"
```

- **b19dd86** — `src/lib/arabic.ts` içine `arabicWordKey`, `isLafzatullahWord` ve `splitArabicText` eklendi; `src/reader/ArabicText.tsx` yalnızca tam kelime (Lafzatullah/Rabb) ve boşlukla ayrılmış bağımsız durak işaretlerini `text-red-700 dark:text-red-400` ile boyar. `MushafLines` ve `VerseView` bileşenleri bu güvenli bileşene geçirildi; `ReaderSettings.colorLafzatullah` (varsayılan `true`) ve Ayarlar menüsündeki **“Lafzatullah ve Durakları Renklendir”** anahtarı eklendi.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-17 — Faz 37 tamamlandı

`git log --oneline` (Faz 37 özellik commit'i sonrası):

```text
74efdcf feat: remove sidebar prayer links and add mosque icon
063b431 docs: record phase 36 progress and verification
b19dd86 feat: color Lafzatullah words and waqf marks safely
de92cb9 docs: record phase 35 rollback
```

- **74efdcf** — `CatalogSidebar` içindeki arama kutusunun altında yer alan **Namaz Vakitleri** ve **Kıble Pusulası** düğmeleri kaldırıldı; kullanılmayan `onOpenQibla`/`onOpenPrayerTimes` prop'ları ve `ReaderApp` içindeki ilgili bağlantı temizlendi (Kıble Pusulası'na Namaz Vakitleri modalının altındaki bağlantıdan erişilmeye devam edilir). `MoonStar` ikonu sağ üst namaz vakti rozetinden (mobil dikey ikon ve yatay/masaüstü metinli hal) ve Namaz Vakitleri modal başlığından kaldırılıp yeni özel `MosqueDomeMinaretIcon` SVG bileşeniyle değiştirildi. `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.

### 2026-12-17 — Faz 38 tamamlandı

`git log --oneline` (Faz 38 özellik commit'i sonrası):

```text
ede9bfe feat: group repeated meals and clear ghost media session
74efdcf feat: remove sidebar prayer links and add mosque icon
063b431 docs: record phase 36 progress and verification
b19dd86 feat: color Lafzatullah words and waqf marks safely
```

- **ede9bfe** — `ScrollReader` akış görünümünde ardışık ayetlerin normalize edilmiş `tr` metni birebir aynıysa meal gruplanıp yalnızca grubun son ayeti altında `74:11–14` gibi aralık rozetiyle bir kez gösterildi; ayet verileri ve etkileşimleri korundu. `useQuranAudio` içine `clearMediaSession` eklendi; `reset`/kapatma, unmount ve `pagehide` (ses çalmıyorsa) sırasında `<audio>` kaynağı bırakılıp Media Session metadata, playbackState ve `play/pause/previoustrack/nexttrack/stop` handler'ları temizlendi; `stop` aksiyonu mevcut `reset` fonksiyonuna bağlandı ve yeniden oynatma başlarken handler'lar yeniden kuruldu. `npm run check` (oxlint + tsc + vite build) başarılı.
- Bu güncelleme ayrı bir `docs:` commit'i ile kaydedilir ve ardından `origin/main` dalına push edilir.
