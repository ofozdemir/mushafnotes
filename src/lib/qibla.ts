export interface Coordinates {
  latitude: number
  longitude: number
}

/** Kâbe'nin coğrafi koordinatları. */
export const KAABA_COORDS: Coordinates = {
  latitude: 21.4225,
  longitude: 39.8262,
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const toDegrees = (radians: number) => (radians * 180) / Math.PI

/**
 * İki koordinat arasındaki büyük daire başlangıç açısını (kerteriz) kuzeyden
 * saat yönünde 0–360 derece olarak hesaplar.
 */
export function calculateQiblaBearing(from: Coordinates, to: Coordinates = KAABA_COORDS): number {
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const deltaLon = toRadians(to.longitude - from.longitude)

  const y = Math.sin(deltaLon) * Math.cos(lat2)
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon)

  return (toDegrees(Math.atan2(y, x)) + 360) % 360
}

/** İki nokta arasındaki yaklaşık yüzey mesafesini kilometre cinsinden hesaplar. */
export function distanceToKaaba(from: Coordinates, to: Coordinates = KAABA_COORDS): number {
  const earthRadiusKm = 6371
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const deltaLat = toRadians(to.latitude - from.latitude)
  const deltaLon = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const DIRECTION_LABELS = [
  'kuzey',
  'kuzeydoğu',
  'doğu',
  'güneydoğu',
  'güney',
  'güneybatı',
  'batı',
  'kuzeybatı',
] as const

/** Kerterizi en yakın 8 yönlü Türkçe yön adına çevirir. */
export function bearingDirection(bearing: number): string {
  const normalized = ((bearing % 360) + 360) % 360
  return DIRECTION_LABELS[Math.round(normalized / 45) % 8]
}

/**
 * Cihaz yön sensöründen gelen alfa açısını kuzeyden saat yönündeki yön açısına çevirir.
 * `screenAngle`, cihazın doğal yönüne göre ekran dönüş açısıdır (0/90/180/270).
 */
export function headingFromAlpha(alpha: number, screenAngle = 0): number {
  return (((360 - alpha + screenAngle) % 360) + 360) % 360
}
