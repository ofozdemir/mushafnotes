import { db, type PrayerCalendarRecord, type PrayerDayRecord, type PrayerTimeKey } from '../db/database'

export const ALADHAN_API_BASE = 'https://api.aladhan.com/v1'
export const ALADHAN_METHOD = 13
const LOCATION_STORAGE_KEY = 'mushafnotes.prayerLocation'
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
const FALLBACK_TIMEZONE = 'Europe/Istanbul'

export interface PrayerLocation {
  id: string
  label: string
  latitude: number
  longitude: number
  source: 'gps' | 'manual'
  timezone?: string
}

export interface ManualCity {
  id: string
  name: string
  group: 'turkiye' | 'dunya'
  latitude: number
  longitude: number
  timezone: string
}

export interface PrayerTimeDefinition {
  key: PrayerTimeKey
  name: string
  fields: string[]
}

export const PRAYER_DEFINITIONS: PrayerTimeDefinition[] = [
  { key: 'imsak', name: 'İmsak', fields: ['Imsak', 'Fajr'] },
  { key: 'gunes', name: 'Güneş', fields: ['Sunrise'] },
  { key: 'ogle', name: 'Öğle', fields: ['Dhuhr'] },
  { key: 'ikindi', name: 'İkindi', fields: ['Asr'] },
  { key: 'aksam', name: 'Akşam', fields: ['Maghrib', 'Sunset'] },
  { key: 'yatsi', name: 'Yatsı', fields: ['Isha'] },
]

const HIJRI_MONTHS_TR = [
  'Muharrem',
  'Safer',
  'Rebîülevvel',
  'Rebîülâhir',
  'Cemâziyelevvel',
  'Cemâziyelâhir',
  'Receb',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
]

export const PRAYER_CITIES: ManualCity[] = [
  { id: 'adana', name: 'Adana', group: 'turkiye', latitude: 37.0000, longitude: 35.3213, timezone: 'Europe/Istanbul' },
  { id: 'adiyaman', name: 'Adıyaman', group: 'turkiye', latitude: 37.7648, longitude: 38.2786, timezone: 'Europe/Istanbul' },
  { id: 'afyonkarahisar', name: 'Afyonkarahisar', group: 'turkiye', latitude: 38.7507, longitude: 30.5567, timezone: 'Europe/Istanbul' },
  { id: 'agri', name: 'Ağrı', group: 'turkiye', latitude: 39.7191, longitude: 43.0503, timezone: 'Europe/Istanbul' },
  { id: 'aksaray', name: 'Aksaray', group: 'turkiye', latitude: 38.3687, longitude: 34.0370, timezone: 'Europe/Istanbul' },
  { id: 'amasya', name: 'Amasya', group: 'turkiye', latitude: 40.6499, longitude: 35.8353, timezone: 'Europe/Istanbul' },
  { id: 'ankara', name: 'Ankara', group: 'turkiye', latitude: 39.9334, longitude: 32.8597, timezone: 'Europe/Istanbul' },
  { id: 'antalya', name: 'Antalya', group: 'turkiye', latitude: 36.8969, longitude: 30.7133, timezone: 'Europe/Istanbul' },
  { id: 'ardahan', name: 'Ardahan', group: 'turkiye', latitude: 41.1105, longitude: 42.7022, timezone: 'Europe/Istanbul' },
  { id: 'artvin', name: 'Artvin', group: 'turkiye', latitude: 41.1828, longitude: 41.8183, timezone: 'Europe/Istanbul' },
  { id: 'aydin', name: 'Aydın', group: 'turkiye', latitude: 37.8560, longitude: 27.8416, timezone: 'Europe/Istanbul' },
  { id: 'balikesir', name: 'Balıkesir', group: 'turkiye', latitude: 39.6484, longitude: 27.8826, timezone: 'Europe/Istanbul' },
  { id: 'bartin', name: 'Bartın', group: 'turkiye', latitude: 41.6344, longitude: 32.3373, timezone: 'Europe/Istanbul' },
  { id: 'batman', name: 'Batman', group: 'turkiye', latitude: 37.8812, longitude: 41.1351, timezone: 'Europe/Istanbul' },
  { id: 'bayburt', name: 'Bayburt', group: 'turkiye', latitude: 40.2552, longitude: 40.2249, timezone: 'Europe/Istanbul' },
  { id: 'bilecik', name: 'Bilecik', group: 'turkiye', latitude: 40.1451, longitude: 29.9799, timezone: 'Europe/Istanbul' },
  { id: 'bingol', name: 'Bingöl', group: 'turkiye', latitude: 38.8847, longitude: 40.4939, timezone: 'Europe/Istanbul' },
  { id: 'bitlis', name: 'Bitlis', group: 'turkiye', latitude: 38.4004, longitude: 42.1095, timezone: 'Europe/Istanbul' },
  { id: 'bolu', name: 'Bolu', group: 'turkiye', latitude: 40.7350, longitude: 31.6061, timezone: 'Europe/Istanbul' },
  { id: 'burdur', name: 'Burdur', group: 'turkiye', latitude: 37.7203, longitude: 30.2908, timezone: 'Europe/Istanbul' },
  { id: 'bursa', name: 'Bursa', group: 'turkiye', latitude: 40.1826, longitude: 29.0665, timezone: 'Europe/Istanbul' },
  { id: 'canakkale', name: 'Çanakkale', group: 'turkiye', latitude: 40.1553, longitude: 26.4142, timezone: 'Europe/Istanbul' },
  { id: 'cankiri', name: 'Çankırı', group: 'turkiye', latitude: 40.6013, longitude: 33.6134, timezone: 'Europe/Istanbul' },
  { id: 'corum', name: 'Çorum', group: 'turkiye', latitude: 40.5506, longitude: 34.9556, timezone: 'Europe/Istanbul' },
  { id: 'denizli', name: 'Denizli', group: 'turkiye', latitude: 37.7765, longitude: 29.0864, timezone: 'Europe/Istanbul' },
  { id: 'diyarbakir', name: 'Diyarbakır', group: 'turkiye', latitude: 37.9144, longitude: 40.2306, timezone: 'Europe/Istanbul' },
  { id: 'duzce', name: 'Düzce', group: 'turkiye', latitude: 40.8438, longitude: 31.1565, timezone: 'Europe/Istanbul' },
  { id: 'edirne', name: 'Edirne', group: 'turkiye', latitude: 41.6818, longitude: 26.5623, timezone: 'Europe/Istanbul' },
  { id: 'elazig', name: 'Elazığ', group: 'turkiye', latitude: 38.6810, longitude: 39.2264, timezone: 'Europe/Istanbul' },
  { id: 'erzincan', name: 'Erzincan', group: 'turkiye', latitude: 39.7500, longitude: 39.5000, timezone: 'Europe/Istanbul' },
  { id: 'erzurum', name: 'Erzurum', group: 'turkiye', latitude: 39.9000, longitude: 41.2700, timezone: 'Europe/Istanbul' },
  { id: 'eskisehir', name: 'Eskişehir', group: 'turkiye', latitude: 39.7767, longitude: 30.5206, timezone: 'Europe/Istanbul' },
  { id: 'gaziantep', name: 'Gaziantep', group: 'turkiye', latitude: 37.0662, longitude: 37.3833, timezone: 'Europe/Istanbul' },
  { id: 'giresun', name: 'Giresun', group: 'turkiye', latitude: 40.9128, longitude: 38.3895, timezone: 'Europe/Istanbul' },
  { id: 'gumushane', name: 'Gümüşhane', group: 'turkiye', latitude: 40.4386, longitude: 39.5086, timezone: 'Europe/Istanbul' },
  { id: 'hakkari', name: 'Hakkari', group: 'turkiye', latitude: 37.5744, longitude: 43.7408, timezone: 'Europe/Istanbul' },
  { id: 'hatay', name: 'Hatay', group: 'turkiye', latitude: 36.2021, longitude: 36.1606, timezone: 'Europe/Istanbul' },
  { id: 'igdir', name: 'Iğdır', group: 'turkiye', latitude: 39.9167, longitude: 44.0333, timezone: 'Europe/Istanbul' },
  { id: 'isparta', name: 'Isparta', group: 'turkiye', latitude: 37.7648, longitude: 30.5566, timezone: 'Europe/Istanbul' },
  { id: 'istanbul', name: 'İstanbul', group: 'turkiye', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' },
  { id: 'izmir', name: 'İzmir', group: 'turkiye', latitude: 38.4192, longitude: 27.1287, timezone: 'Europe/Istanbul' },
  { id: 'kahramanmaras', name: 'Kahramanmaraş', group: 'turkiye', latitude: 37.5858, longitude: 36.9371, timezone: 'Europe/Istanbul' },
  { id: 'karabuk', name: 'Karabük', group: 'turkiye', latitude: 41.2061, longitude: 32.6204, timezone: 'Europe/Istanbul' },
  { id: 'karaman', name: 'Karaman', group: 'turkiye', latitude: 37.1759, longitude: 33.2287, timezone: 'Europe/Istanbul' },
  { id: 'kars', name: 'Kars', group: 'turkiye', latitude: 40.6013, longitude: 43.0975, timezone: 'Europe/Istanbul' },
  { id: 'kastamonu', name: 'Kastamonu', group: 'turkiye', latitude: 41.3887, longitude: 33.7827, timezone: 'Europe/Istanbul' },
  { id: 'kayseri', name: 'Kayseri', group: 'turkiye', latitude: 38.7312, longitude: 35.4787, timezone: 'Europe/Istanbul' },
  { id: 'kirikkale', name: 'Kırıkkale', group: 'turkiye', latitude: 39.8468, longitude: 33.5153, timezone: 'Europe/Istanbul' },
  { id: 'kirklareli', name: 'Kırklareli', group: 'turkiye', latitude: 41.7355, longitude: 27.2244, timezone: 'Europe/Istanbul' },
  { id: 'kirsehir', name: 'Kırşehir', group: 'turkiye', latitude: 39.1425, longitude: 34.1709, timezone: 'Europe/Istanbul' },
  { id: 'kilis', name: 'Kilis', group: 'turkiye', latitude: 36.7184, longitude: 37.1212, timezone: 'Europe/Istanbul' },
  { id: 'kocaeli', name: 'Kocaeli', group: 'turkiye', latitude: 40.8533, longitude: 29.8815, timezone: 'Europe/Istanbul' },
  { id: 'konya', name: 'Konya', group: 'turkiye', latitude: 37.8746, longitude: 32.4932, timezone: 'Europe/Istanbul' },
  { id: 'kutahya', name: 'Kütahya', group: 'turkiye', latitude: 39.4242, longitude: 29.9833, timezone: 'Europe/Istanbul' },
  { id: 'malatya', name: 'Malatya', group: 'turkiye', latitude: 38.3552, longitude: 38.3095, timezone: 'Europe/Istanbul' },
  { id: 'manisa', name: 'Manisa', group: 'turkiye', latitude: 38.6191, longitude: 27.4289, timezone: 'Europe/Istanbul' },
  { id: 'mardin', name: 'Mardin', group: 'turkiye', latitude: 37.3212, longitude: 40.7245, timezone: 'Europe/Istanbul' },
  { id: 'mersin', name: 'Mersin', group: 'turkiye', latitude: 36.8000, longitude: 34.6333, timezone: 'Europe/Istanbul' },
  { id: 'mugla', name: 'Muğla', group: 'turkiye', latitude: 37.2153, longitude: 28.3636, timezone: 'Europe/Istanbul' },
  { id: 'mus', name: 'Muş', group: 'turkiye', latitude: 38.7432, longitude: 41.5065, timezone: 'Europe/Istanbul' },
  { id: 'nevsehir', name: 'Nevşehir', group: 'turkiye', latitude: 38.6939, longitude: 34.6857, timezone: 'Europe/Istanbul' },
  { id: 'nigde', name: 'Niğde', group: 'turkiye', latitude: 37.9667, longitude: 34.6833, timezone: 'Europe/Istanbul' },
  { id: 'ordu', name: 'Ordu', group: 'turkiye', latitude: 40.9839, longitude: 37.8764, timezone: 'Europe/Istanbul' },
  { id: 'osmaniye', name: 'Osmaniye', group: 'turkiye', latitude: 37.0742, longitude: 36.2464, timezone: 'Europe/Istanbul' },
  { id: 'rize', name: 'Rize', group: 'turkiye', latitude: 41.0201, longitude: 40.5234, timezone: 'Europe/Istanbul' },
  { id: 'sakarya', name: 'Sakarya', group: 'turkiye', latitude: 40.7731, longitude: 30.4033, timezone: 'Europe/Istanbul' },
  { id: 'samsun', name: 'Samsun', group: 'turkiye', latitude: 41.2867, longitude: 36.3300, timezone: 'Europe/Istanbul' },
  { id: 'sanliurfa', name: 'Şanlıurfa', group: 'turkiye', latitude: 37.1591, longitude: 38.7969, timezone: 'Europe/Istanbul' },
  { id: 'siirt', name: 'Siirt', group: 'turkiye', latitude: 37.9333, longitude: 41.9500, timezone: 'Europe/Istanbul' },
  { id: 'sinop', name: 'Sinop', group: 'turkiye', latitude: 42.0231, longitude: 35.1531, timezone: 'Europe/Istanbul' },
  { id: 'sivas', name: 'Sivas', group: 'turkiye', latitude: 39.7477, longitude: 37.0179, timezone: 'Europe/Istanbul' },
  { id: 'sirnak', name: 'Şırnak', group: 'turkiye', latitude: 37.5189, longitude: 42.4543, timezone: 'Europe/Istanbul' },
  { id: 'tekirdag', name: 'Tekirdağ', group: 'turkiye', latitude: 40.9833, longitude: 27.5167, timezone: 'Europe/Istanbul' },
  { id: 'tokat', name: 'Tokat', group: 'turkiye', latitude: 40.3139, longitude: 36.5544, timezone: 'Europe/Istanbul' },
  { id: 'trabzon', name: 'Trabzon', group: 'turkiye', latitude: 41.0027, longitude: 39.7168, timezone: 'Europe/Istanbul' },
  { id: 'tunceli', name: 'Tunceli', group: 'turkiye', latitude: 39.1079, longitude: 39.5401, timezone: 'Europe/Istanbul' },
  { id: 'usak', name: 'Uşak', group: 'turkiye', latitude: 38.6823, longitude: 29.4082, timezone: 'Europe/Istanbul' },
  { id: 'van', name: 'Van', group: 'turkiye', latitude: 38.4942, longitude: 43.3800, timezone: 'Europe/Istanbul' },
  { id: 'yalova', name: 'Yalova', group: 'turkiye', latitude: 40.6500, longitude: 29.2667, timezone: 'Europe/Istanbul' },
  { id: 'yozgat', name: 'Yozgat', group: 'turkiye', latitude: 39.8200, longitude: 34.8044, timezone: 'Europe/Istanbul' },
  { id: 'zonguldak', name: 'Zonguldak', group: 'turkiye', latitude: 41.4564, longitude: 31.7987, timezone: 'Europe/Istanbul' },
  { id: 'mekke', name: 'Mekke', group: 'dunya', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh' },
  { id: 'medine', name: 'Medine', group: 'dunya', latitude: 24.4672, longitude: 39.6111, timezone: 'Asia/Riyadh' },
  { id: 'kudus', name: 'Kudüs', group: 'dunya', latitude: 31.7683, longitude: 35.2137, timezone: 'Asia/Jerusalem' },
  { id: 'londra', name: 'Londra', group: 'dunya', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London' },
  { id: 'paris', name: 'Paris', group: 'dunya', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris' },
  { id: 'berlin', name: 'Berlin', group: 'dunya', latitude: 52.5200, longitude: 13.4050, timezone: 'Europe/Berlin' },
  { id: 'saraybosna', name: 'Saraybosna', group: 'dunya', latitude: 43.8563, longitude: 18.4131, timezone: 'Europe/Sarajevo' },
  { id: 'baku', name: 'Bakü', group: 'dunya', latitude: 40.4093, longitude: 49.8671, timezone: 'Asia/Baku' },
  { id: 'kahire', name: 'Kahire', group: 'dunya', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' },
  { id: 'dubai', name: 'Dubai', group: 'dunya', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'kualalumpur', name: 'Kuala Lumpur', group: 'dunya', latitude: 3.1390, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'jakarta', name: 'Jakarta', group: 'dunya', latitude: -6.2088, longitude: 106.8456, timezone: 'Asia/Jakarta' },
  { id: 'newyork', name: 'New York', group: 'dunya', latitude: 40.7128, longitude: -74.0060, timezone: 'America/New_York' },
  { id: 'toronto', name: 'Toronto', group: 'dunya', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
  { id: 'tokyo', name: 'Tokyo', group: 'dunya', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
  { id: 'sydney', name: 'Sidney', group: 'dunya', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
  { id: 'moskova', name: 'Moskova', group: 'dunya', latitude: 55.7558, longitude: 37.6173, timezone: 'Europe/Moscow' },
]

export interface PrayerSlot {
  key: PrayerTimeKey
  name: string
  time: string
  timestamp: number
}

export interface PrayerSchedule {
  dateKey: string
  today: PrayerDayRecord
  slots: PrayerSlot[]
  activeKey: PrayerTimeKey
  active: PrayerSlot
  next: PrayerSlot
  nextIsTomorrow: boolean
  remainingMs: number
  hijriLabel: string
}

export function findCity(cityId: string): ManualCity | undefined {
  return PRAYER_CITIES.find((city) => city.id === cityId)
}

export function locationFromCity(city: ManualCity): PrayerLocation {
  return {
    id: `city:${city.id}`,
    label: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    source: 'manual',
    timezone: city.timezone,
  }
}

export function readSavedPrayerLocation(): PrayerLocation | null {
  try {
    const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PrayerLocation>
    if (
      typeof parsed.id !== 'string' ||
      typeof parsed.label !== 'string' ||
      typeof parsed.latitude !== 'number' ||
      !Number.isFinite(parsed.latitude) ||
      typeof parsed.longitude !== 'number' ||
      !Number.isFinite(parsed.longitude)
    ) {
      return null
    }
    return {
      id: parsed.id,
      label: parsed.label,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      source: parsed.source === 'manual' ? 'manual' : 'gps',
      timezone: typeof parsed.timezone === 'string' ? parsed.timezone : undefined,
    }
  } catch {
    return null
  }
}

export function savePrayerLocation(location: PrayerLocation): void {
  try {
    window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location))
  } catch {
    // localStorage kullanılamıyorsa oturum boyunca konum bellekte tutulur.
  }
}

export function formatHijriDate(day: Pick<PrayerDayRecord, 'hijri'>): string {
  const monthName = HIJRI_MONTHS_TR[day.hijri.month - 1] ?? ''
  return `${day.hijri.day} ${monthName} ${day.hijri.year}`.trim()
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

function cleanTiming(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const match = value.match(/(\d{1,2}):(\d{2})/)
  if (!match) return null
  return `${pad2(Number(match[1]))}:${match[2]}`
}

function parseTime(time: string): { hour: number; minute: number } {
  const [hourPart, minutePart] = time.split(':')
  return { hour: Number(hourPart) || 0, minute: Number(minutePart) || 0 }
}

function resolveTimeZone(timeZone?: string): string {
  if (timeZone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date())
      return timeZone
    } catch {
      // Geçersiz saat dilimi verilirse tarayıcı saat dilimine düşülür.
    }
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || FALLBACK_TIMEZONE
  } catch {
    return FALLBACK_TIMEZONE
  }
}

interface ZonedParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const parts = formatter.formatToParts(date)
  const lookup = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  return {
    year: lookup('year'),
    month: lookup('month'),
    day: lookup('day'),
    hour: lookup('hour'),
    minute: lookup('minute'),
    second: lookup('second'),
  }
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = getZonedParts(date, timeZone)
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  )
  return asUtc - Math.floor(date.getTime() / 1000) * 1000
}

function zonedDateTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0)
  const firstOffset = getTimeZoneOffsetMs(new Date(guess), timeZone)
  let result = guess - firstOffset
  const secondOffset = getTimeZoneOffsetMs(new Date(result), timeZone)
  if (secondOffset !== firstOffset) result = guess - secondOffset
  return result
}

export function getDateKeyInTimeZone(date: Date, timeZone?: string): string {
  const parts = getZonedParts(date, resolveTimeZone(timeZone))
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`
}

export function getPeriodInTimeZone(
  date: Date,
  timeZone?: string,
): { year: number; month: number } {
  const parts = getZonedParts(date, resolveTimeZone(timeZone))
  return { year: parts.year, month: parts.month }
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

export function prayerCalendarKey(
  year: number,
  month: number,
  latitude: number,
  longitude: number,
): string {
  return `${year}-${pad2(month)}:${latitude.toFixed(3)}:${longitude.toFixed(3)}`
}

function parseAladhanCalendar(
  payload: unknown,
  location: PrayerLocation,
  year: number,
  month: number,
): PrayerCalendarRecord {
  const root = payload as {
    code?: number
    data?: unknown
    status?: string
  }
  if (!root || root.code !== 200 || !Array.isArray(root.data)) {
    throw new Error('Namaz vakitleri sunucusundan geçersiz yanıt alındı.')
  }
  const rawDays = root.data as Array<{
    timings?: Record<string, unknown>
    date?: {
      gregorian?: { date?: string; day?: string; month?: { number?: number | string }; year?: string }
      hijri?: {
        day?: string
        month?: { number?: number | string; en?: string }
        year?: string
      }
    }
    meta?: { timezone?: string }
  }>

  let timezone: string | undefined
  const days: PrayerDayRecord[] = []
  for (const rawDay of rawDays) {
    const rawTimings = rawDay.timings ?? {}
    const times = {} as Record<PrayerTimeKey, string>
    for (const definition of PRAYER_DEFINITIONS) {
      const value = definition.fields
        .map((field) => cleanTiming(rawTimings[field]))
        .find((item): item is string => Boolean(item))
      if (!value) {
        throw new Error('Namaz vakitleri verisinde eksik alan bulundu.')
      }
      times[definition.key] = value
    }

    const gregorian = rawDay.date?.gregorian
    let dateKey = ''
    if (gregorian?.date) {
      const [dayPart, monthPart, yearPart] = gregorian.date.split('-')
      dateKey = `${yearPart}-${monthPart}-${dayPart}`
    } else if (gregorian) {
      dateKey = `${gregorian.year}-${pad2(Number(gregorian.month?.number ?? month))}-${pad2(
        Number(gregorian.day ?? 1),
      )}`
    }
    if (!dateKey) continue

    const hijri = rawDay.date?.hijri
    days.push({
      date: dateKey,
      times,
      hijri: {
        day: Number(hijri?.day ?? 1),
        month: Number(hijri?.month?.number ?? 1),
        year: Number(hijri?.year ?? 1448),
      },
    })
    if (!timezone && rawDay.meta?.timezone) timezone = rawDay.meta.timezone
  }

  if (days.length === 0) {
    throw new Error('Namaz vakitleri listesi boş döndü.')
  }

  return {
    key: prayerCalendarKey(year, month, location.latitude, location.longitude),
    latitude: location.latitude,
    longitude: location.longitude,
    year,
    month,
    timezone: resolveTimeZone(timezone ?? location.timezone),
    days,
    updatedAt: Date.now(),
  }
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { signal: controller.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

export async function fetchPrayerCalendar(
  location: PrayerLocation,
  year: number,
  month: number,
): Promise<PrayerCalendarRecord> {
  const key = prayerCalendarKey(year, month, location.latitude, location.longitude)
  try {
    const cached = await db.prayerTimes.get(key)
    if (cached && cached.days.length > 0) return cached
  } catch {
    // IndexedDB okunamazsa ağ isteğine devam edilir.
  }

  const url =
    `${ALADHAN_API_BASE}/calendar/${year}/${month}` +
    `?latitude=${location.latitude}&longitude=${location.longitude}&method=${ALADHAN_METHOD}`

  let response: Response
  try {
    response = await fetchWithTimeout(url, 12000)
  } catch {
    throw new Error('Namaz vakitleri alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.')
  }
  if (!response.ok) {
    throw new Error(`Namaz vakitleri sunucusu ${response.status} yanıtı döndürdü.`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error('Namaz vakitleri yanıtı okunamadı.')
  }

  const record = parseAladhanCalendar(payload, location, year, month)
  try {
    await db.prayerTimes.put(record)
  } catch {
    // Önbelleğe yazılamasa da vakitler oturum boyunca gösterilir.
  }
  return record
}

interface ReverseGeocodeResponse {
  city?: string
  locality?: string
  principalSubdivision?: string
  countryName?: string
  localityInfo?: {
    administrative?: Array<{ adminLevel?: number; name?: string }>
  }
}

function normalizeLabel(value: string): string {
  return value.toLocaleLowerCase('tr-TR').trim()
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number,
): Promise<string> {
  const url =
    `${REVERSE_GEOCODE_URL}?latitude=${latitude}&longitude=${longitude}` +
    '&localityLanguage=tr'
  const response = await fetchWithTimeout(url, 8000)
  if (!response.ok) throw new Error('Ters coğrafi kodlama başarısız oldu.')
  const data = (await response.json()) as ReverseGeocodeResponse
  const administrative = data.localityInfo?.administrative ?? []
  const district = [...administrative]
    .reverse()
    .find((item) => item.adminLevel === 6 && typeof item.name === 'string' && item.name.trim())
    ?.name
  const city = data.city?.trim() || data.principalSubdivision?.trim() || ''
  if (district && city && normalizeLabel(district) !== normalizeLabel(city)) {
    return `${district}, ${city}`
  }
  return (
    district ||
    city ||
    data.locality?.trim() ||
    data.principalSubdivision?.trim() ||
    data.countryName?.trim() ||
    `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`
  )
}

export function geolocationErrorMessage(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Konum izni verilmedi. Aşağıdan şehrinizi seçerek vakitleri görüntüleyebilirsiniz.'
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return 'Konum bilgisi şu anda alınamıyor. Şehrinizi seçerek devam edebilirsiniz.'
  }
  if (error.code === error.TIMEOUT) {
    return 'Konum isteği zaman aşımına uğradı. Şehrinizi seçerek devam edebilirsiniz.'
  }
  return 'Konum alınamadı. Şehrinizi seçerek devam edebilirsiniz.'
}

function buildSlot(
  day: PrayerDayRecord,
  definition: PrayerTimeDefinition,
  timeZone: string,
): PrayerSlot {
  const [year, month, dayOfMonth] = day.date.split('-').map(Number)
  const { hour, minute } = parseTime(day.times[definition.key])
  return {
    key: definition.key,
    name: definition.name,
    time: day.times[definition.key],
    timestamp: zonedDateTimeToUtcMs(year, month, dayOfMonth, hour, minute, timeZone),
  }
}

export function computePrayerSchedule(
  calendar: PrayerCalendarRecord,
  nowMs: number,
  nextCalendar?: PrayerCalendarRecord | null,
): PrayerSchedule | null {
  const timeZone = resolveTimeZone(calendar.timezone)
  const todayKey = getDateKeyInTimeZone(new Date(nowMs), timeZone)
  const today = calendar.days.find((day) => day.date === todayKey)
  if (!today) return null

  const slots = PRAYER_DEFINITIONS.map((definition) =>
    buildSlot(today, definition, timeZone),
  )
  let lastPassedIndex = -1
  let nextIndex = -1
  for (let index = 0; index < slots.length; index += 1) {
    if (slots[index].timestamp <= nowMs) lastPassedIndex = index
    if (nextIndex === -1 && slots[index].timestamp > nowMs) nextIndex = index
  }

  const activeIndex = lastPassedIndex === -1 ? slots.length - 1 : lastPassedIndex
  const active = slots[activeIndex]

  let next: PrayerSlot
  let nextIsTomorrow = false
  if (nextIndex !== -1) {
    next = slots[nextIndex]
  } else {
    nextIsTomorrow = true
    const tomorrowKey = addDaysToDateKey(today.date, 1)
    const candidates = [calendar, nextCalendar]
    let tomorrowDay: PrayerDayRecord | undefined
    for (const candidate of candidates) {
      if (!candidate) continue
      const match = candidate.days.find((day) => day.date === tomorrowKey)
      if (match) {
        tomorrowDay = match
        break
      }
    }
    const imsakDefinition = PRAYER_DEFINITIONS[0]
    if (tomorrowDay) {
      next = buildSlot(tomorrowDay, imsakDefinition, timeZone)
    } else {
      next = {
        ...slots[0],
        timestamp: slots[0].timestamp + 24 * 60 * 60 * 1000,
      }
    }
  }

  return {
    dateKey: todayKey,
    today,
    slots,
    activeKey: active.key,
    active,
    next,
    nextIsTomorrow,
    remainingMs: Math.max(0, next.timestamp - nowMs),
    hijriLabel: formatHijriDate(today),
  }
}

export function formatCountdownCompact(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return `${pad2(hours)}:${pad2(minutes)}`
  return `${pad2(minutes)}:${pad2(seconds)}`
}

export function formatCountdownLong(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
}
