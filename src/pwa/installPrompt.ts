export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export interface PwaInstallState {
  standalone: boolean
  installed: boolean
  dismissed: boolean
  ios: boolean
  canPrompt: boolean
  visible: boolean
}

const INSTALLED_KEY = 'pwa_installed'
const DISMISSED_KEY = 'pwa_install_dismissed'

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

function writeFlag(key: string): void {
  try {
    window.localStorage.setItem(key, 'true')
  } catch {
    // localStorage kullanılamıyorsa oturum süresince korunur.
  }
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIOSDevice(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { maxTouchPoints?: number }
  const ua = nav.userAgent ?? ''
  if (/iphone|ipad|ipod/i.test(ua)) return true
  return nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installed = false
let dismissed = false
let standalone = false
let ios = false
let initialized = false
const listeners = new Set<() => void>()

function computeSnapshot(): PwaInstallState {
  const baseVisible = !standalone && !installed && !dismissed
  const canPrompt = baseVisible && deferredPrompt !== null
  const showIosGuide = baseVisible && ios
  return {
    standalone,
    installed,
    dismissed,
    ios,
    canPrompt,
    visible: canPrompt || showIosGuide,
  }
}

let snapshot: PwaInstallState = computeSnapshot()

function publish(): void {
  snapshot = computeSnapshot()
  for (const listener of listeners) listener()
}

export function subscribePwaInstall(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getPwaInstallSnapshot(): PwaInstallState {
  return snapshot
}

function markInstalled(): void {
  installed = true
  deferredPrompt = null
  writeFlag(INSTALLED_KEY)
}

export function initPwaInstall(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  standalone = isStandaloneDisplay()
  ios = isIOSDevice()
  installed = standalone || readFlag(INSTALLED_KEY)
  dismissed = readFlag(DISMISSED_KEY)

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    publish()
  })

  window.addEventListener('appinstalled', () => {
    markInstalled()
    publish()
  })

  const media = window.matchMedia('(display-mode: standalone)')
  media.addEventListener?.('change', (event) => {
    standalone = event.matches || isStandaloneDisplay()
    if (standalone) markInstalled()
    publish()
  })

  window.addEventListener('pageshow', () => {
    void refreshPwaInstallState()
  })

  publish()
  void refreshPwaInstallState()
}

export async function refreshPwaInstallState(): Promise<void> {
  if (typeof window === 'undefined') return

  standalone = isStandaloneDisplay()
  ios = isIOSDevice()
  dismissed = dismissed || readFlag(DISMISSED_KEY)
  if (standalone || readFlag(INSTALLED_KEY)) {
    installed = true
    deferredPrompt = null
  }
  publish()

  const nav = window.navigator as Navigator & {
    getInstalledRelatedApps?: () => Promise<unknown[]>
  }
  if (typeof nav.getInstalledRelatedApps !== 'function') return
  try {
    const relatedApps = await nav.getInstalledRelatedApps()
    if (Array.isArray(relatedApps) && relatedApps.length > 0) {
      markInstalled()
      publish()
    }
  } catch {
    // Desteklenmeyen veya izin verilmeyen tarayıcılarda sessizce yok sayılır.
  }
}

export async function promptPwaInstall(): Promise<boolean> {
  const promptEvent = deferredPrompt
  if (!promptEvent) return false

  // beforeinstallprompt tek kullanımlıktır; istem sonrası temizlenir.
  deferredPrompt = null
  publish()

  try {
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    return choice.outcome === 'accepted'
  } catch {
    return false
  }
}

export function dismissPwaInstall(): void {
  dismissed = true
  writeFlag(DISMISSED_KEY)
  publish()
}
