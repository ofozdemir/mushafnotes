import { Bookmark, BookOpen, Cloud, Headphones, Languages, PenLine } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type Feature = {
  icon: LucideIcon
  title: string
  description: string
  meta: string
}

export const features: Feature[] = [
  {
    icon: BookOpen,
    title: 'İki okuma modu',
    description:
      '604 sayfalık Mushaf düzeninde sayfa sayfa ilerleyin ya da kesintisiz akışa geçin. Tek dokunuşla mod değiştirin.',
    meta: 'Mushaf · Akış',
  },
  {
    icon: Languages,
    title: 'Satır arası meal',
    description:
      'Her ayetin hemen altında Türkçe meal. İsteğe bağlı gösterin, yazı boyutunu okuma rahatınıza göre ayarlayın.',
    meta: 'Aç / kapat · Boyut',
  },
  {
    icon: PenLine,
    title: 'Hizalı çizgili defter',
    description:
      'Sayfanın yanındaki defterde bir satıra tıklayın ve yazmaya başlayın. Notlarınız karşısındaki ayetle aynı hizada kalsın.',
    meta: 'Caveat · Architects Daughter',
  },
  {
    icon: Bookmark,
    title: 'İsimli yer imleri',
    description:
      'Ayetlere ve defter satırlarına özel adlar vererek kaydedin. Yer imine tıklayınca ilgili sayfa, ayet ve satır önünüze gelsin.',
    meta: 'Özel isim · Hızlı dönüş',
  },
  {
    icon: Headphones,
    title: 'Tilavet takibi',
    description:
      'İnternet varken seçtiğiniz hafızın sesini dinleyin. Okunan ayet vurgulanır, Mushaf sizi otomatik olarak takip eder.',
    meta: 'Çevrimiçi ses · Ayet vurgusu',
  },
  {
    icon: Cloud,
    title: 'Kendi Drive’ınızda yedek',
    description:
      'İsterseniz notlarınızı, yer imlerinizi ve kaldığınız yeri kendi Google Drive’ınıza yedekleyin. Başka cihazda kaldığınız yerden devam etmek için “Okumaya Devam Et” bildirimi alırsınız.',
    meta: 'İsteğe bağlı · appDataFolder',
  },
]
