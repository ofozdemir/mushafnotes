import { normalizeSurahName } from './search'

export interface LastRead {
  page: number
  surahId: number
  surahName: string
  ayahNumber: number
  updatedAt: number
  deviceId: string
  deviceLabel: string
}

export interface DeviceIdentity {
  deviceId: string
  deviceLabel: string
}

const DEVICE_ID_KEY = 'mushafnotes.deviceId'
const DEVICE_LABEL_KEY = 'mushafnotes.deviceLabel'
const DISMISSED_LAST_READ_KEY = 'mushafnotes.lastRead.dismissedUpdatedAt'

let cachedIdentity: DeviceIdentity | null = null

function generateDeviceId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

function detectDeviceLabel(): string {
  try {
    const navigatorWithHints = navigator as Navigator & {
      userAgentData?: { mobile?: boolean }
      standalone?: boolean
    }
    if (navigatorWithHints.userAgentData?.mobile === true) return 'Mobil'
    const agent = navigator.userAgent || ''
    if (
      /Android|iPhone|iPad|iPod|Mobile|Windows Phone|IEMobile|Opera Mini|Tablet/i.test(agent) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/i.test(agent))
    ) {
      return 'Mobil'
    }
  } catch {
    // Cihaz etiketi algılanamazsa masaüstü kabul edilir.
  }
  return 'Masaüstü'
}

export function getDeviceIdentity(): DeviceIdentity {
  if (cachedIdentity) return cachedIdentity
  const fallbackLabel = detectDeviceLabel()
  try {
    let deviceId = window.localStorage.getItem(DEVICE_ID_KEY)
    if (!deviceId) {
      deviceId = generateDeviceId()
      window.localStorage.setItem(DEVICE_ID_KEY, deviceId)
    }
    let deviceLabel = window.localStorage.getItem(DEVICE_LABEL_KEY)
    if (!deviceLabel) {
      deviceLabel = fallbackLabel
      window.localStorage.setItem(DEVICE_LABEL_KEY, deviceLabel)
    }
    cachedIdentity = { deviceId, deviceLabel }
  } catch {
    cachedIdentity = { deviceId: generateDeviceId(), deviceLabel: fallbackLabel }
  }
  return cachedIdentity
}

export function getDismissedLastReadUpdatedAt(): number {
  try {
    const raw = window.localStorage.getItem(DISMISSED_LAST_READ_KEY)
    if (!raw) return 0
    const value = Number(raw)
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}

export function dismissLastRead(updatedAt: number) {
  try {
    window.localStorage.setItem(DISMISSED_LAST_READ_KEY, String(updatedAt))
  } catch {
    // Reddedilen bildirim damgası saklanamazsa bildirim bu oturumda kapatılır.
  }
}

export function formatLastReadLocation(
  lastRead: Pick<LastRead, 'surahId' | 'surahName' | 'ayahNumber' | 'page'>,
  fallbackSurahName?: string,
): string {
  const surahName =
    normalizeSurahName(lastRead.surahName.trim()) ||
    (fallbackSurahName ? normalizeSurahName(fallbackSurahName) : '') ||
    'Kur’an'
  return `${surahName} ${lastRead.surahId}:${lastRead.ayahNumber} (Sayfa ${lastRead.page})`
}
