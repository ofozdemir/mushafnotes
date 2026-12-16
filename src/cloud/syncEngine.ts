import type { CloudBackup } from './backup'
import {
  applyMergedBackup,
  exportLocalBackup,
  mergeBackups,
  parseCloudBackup,
} from './backup'
import {
  createBackupFile,
  downloadBackup,
  DriveUnauthorizedError,
  findBackupFile,
  uploadBackup,
} from './drive'
import {
  clearStoredSession,
  fetchUserInfo,
  isGoogleConfigured,
  loadStoredSession,
  requestAccessToken,
  revokeToken,
  storeSession,
  type CloudUser,
  type StoredSession,
} from './googleAuth'
import type { LastRead } from '../lib/lastRead'
import { notifyRemoteSync, subscribeSyncChanges } from './syncBus'

export type CloudStatus =
  | 'unconfigured'
  | 'signed-out'
  | 'connecting'
  | 'syncing'
  | 'synced'
  | 'error'

export interface CloudSyncState {
  configured: boolean
  signedIn: boolean
  status: CloudStatus
  user: CloudUser | null
  lastSyncedAt: number | null
  error: string | null
}

const LAST_SYNC_KEY = 'mushafnotes.cloud.lastSyncedAt'
const AUTO_SYNC_DELAY_MS = 1500

let state: CloudSyncState = {
  configured: isGoogleConfigured,
  signedIn: false,
  status: isGoogleConfigured ? 'signed-out' : 'unconfigured',
  user: null,
  lastSyncedAt: null,
  error: null,
}

let session: StoredSession | null = null
let initialized = false
let activeSync: Promise<boolean> | null = null
let activeRemoteCheck: Promise<void> | null = null
let rerunRequested = false
let syncTimer: number | null = null
const listeners = new Set<(next: CloudSyncState) => void>()

function publishRemoteLastRead(lastRead: LastRead | null | undefined) {
  notifyRemoteSync({ lastRead: lastRead ?? null })
}

function readLastSyncedAt(): number | null {
  try {
    const raw = window.localStorage.getItem(LAST_SYNC_KEY)
    if (!raw) return null
    const value = Number(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

function writeLastSyncedAt(value: number) {
  try {
    window.localStorage.setItem(LAST_SYNC_KEY, String(value))
  } catch {
    // Son eşitleme zamanı saklanamasa da senkronizasyon çalışır.
  }
}

function setState(patch: Partial<CloudSyncState>) {
  state = { ...state, ...patch }
  for (const listener of listeners) listener(state)
}

export function getCloudSyncState(): CloudSyncState {
  return state
}

export function subscribeCloudSync(listener: (next: CloudSyncState) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function humanizeError(error: unknown): string {
  if (error instanceof DriveUnauthorizedError) {
    return 'Google oturumunun süresi doldu. Lütfen yeniden giriş yapın.'
  }
  if (error instanceof TypeError) {
    return 'Google Drive’a ulaşılamadı. İnternet bağlantınızı kontrol edin.'
  }
  if (error instanceof Error && error.message) return error.message
  return 'Google Drive yedeği alınamadı.'
}

function endSession(message?: string) {
  if (session) void revokeToken(session.accessToken)
  session = null
  clearStoredSession()
  setState({
    signedIn: false,
    status: 'signed-out',
    user: null,
    error: message ?? null,
  })
}

function scheduleSync(delay = AUTO_SYNC_DELAY_MS) {
  if (!session || !state.configured) return
  if (syncTimer !== null) window.clearTimeout(syncTimer)
  syncTimer = window.setTimeout(() => {
    syncTimer = null
    void syncNow()
  }, delay)
}

async function performSync(): Promise<boolean> {
  if (!session || !state.configured) return false

  if (session.expiresAt <= Date.now() + 5_000) {
    endSession('Google oturumunun süresi doldu. Lütfen yeniden giriş yapın.')
    return false
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setState({
      status: 'error',
      error: 'Çevrimdışısınız. Google Drive yedeği için internet bağlantısı gerekir.',
    })
    return false
  }

  setState({ status: 'syncing', error: null })

  try {
    const accessToken = session.accessToken
    const local = await exportLocalBackup()
    const file = await findBackupFile(accessToken)
    const remoteRaw = file ? await downloadBackup(accessToken, file.id) : null
    const remote = remoteRaw ? parseCloudBackup(remoteRaw) : null
    const merged: CloudBackup = mergeBackups(local, remote)
    const fileId = file?.id ?? (await createBackupFile(accessToken))
    await uploadBackup(accessToken, fileId, merged)
    await applyMergedBackup(merged)
    publishRemoteLastRead(remote?.lastRead)

    const lastSyncedAt = Date.now()
    writeLastSyncedAt(lastSyncedAt)
    setState({ status: 'synced', lastSyncedAt, error: null })
    return true
  } catch (error) {
    if (error instanceof DriveUnauthorizedError) {
      endSession('Google oturumunun süresi doldu. Lütfen yeniden giriş yapın.')
      return false
    }
    setState({ status: 'error', error: humanizeError(error) })
    return false
  }
}

export function syncNow(): Promise<boolean> {
  if (!session || !state.configured) return Promise.resolve(false)
  if (activeSync) {
    rerunRequested = true
    return activeSync
  }

  activeSync = (async () => {
    let ok = false
    do {
      rerunRequested = false
      ok = await performSync()
    } while (ok && rerunRequested && session)
    return ok
  })().finally(() => {
    activeSync = null
  })

  return activeSync
}

// Sekme odağa geldiğinde Drive'daki lastRead kaydını sessizce okur; hata durumunu arayüze taşımaz.
export function checkRemoteLastRead(): Promise<void> {
  if (!session || !state.configured) return Promise.resolve()
  if (session.expiresAt <= Date.now() + 5_000) return Promise.resolve()
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve()
  if (activeRemoteCheck) return activeRemoteCheck

  const accessToken = session.accessToken
  activeRemoteCheck = (async () => {
    try {
      const file = await findBackupFile(accessToken)
      if (!file) return
      const remoteRaw = await downloadBackup(accessToken, file.id)
      const remote = remoteRaw ? parseCloudBackup(remoteRaw) : null
      publishRemoteLastRead(remote?.lastRead)
    } catch {
      // Arka plan kontrolü sessizce yutulur; durum yalnızca normal eşitlemede güncellenir.
    } finally {
      activeRemoteCheck = null
    }
  })()

  return activeRemoteCheck
}

export async function signInToGoogle(): Promise<boolean> {
  if (!state.configured) {
    setState({ error: 'Google girişi bu kurulumda yapılandırılmamış.' })
    return false
  }
  setState({ status: 'connecting', error: null })
  try {
    const token = await requestAccessToken('select_account')
    const user = await fetchUserInfo(token.accessToken)
    session = { accessToken: token.accessToken, expiresAt: token.expiresAt, user }
    storeSession(session)
    setState({ signedIn: true, status: 'syncing', user: user ?? null, error: null })
    return await syncNow()
  } catch (error) {
    setState({
      signedIn: Boolean(session),
      status: session ? 'synced' : 'signed-out',
      error: humanizeError(error),
    })
    return false
  }
}

export function signOutFromGoogle() {
  if (syncTimer !== null) {
    window.clearTimeout(syncTimer)
    syncTimer = null
  }
  rerunRequested = false
  endSession()
}

export function initCloudSync() {
  if (initialized) return
  initialized = true

  state = {
    ...state,
    configured: isGoogleConfigured,
    lastSyncedAt: readLastSyncedAt(),
  }

  if (!isGoogleConfigured) {
    state = { ...state, signedIn: false, status: 'unconfigured', user: null, error: null }
    return
  }

  subscribeSyncChanges((source) => {
    if (source === 'local') scheduleSync()
  })

  const stored = loadStoredSession()
  if (stored) {
    session = stored
    state = {
      ...state,
      signedIn: true,
      status: 'syncing',
      user: stored.user ?? null,
      error: null,
    }
    void syncNow()
  } else {
    state = { ...state, signedIn: false, status: 'signed-out', user: null }
  }

  window.addEventListener('online', () => {
    if (session) scheduleSync(200)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !session) return
    void checkRemoteLastRead()
    const last = state.lastSyncedAt ?? 0
    if (Date.now() - last > 60_000) scheduleSync(200)
  })
  window.addEventListener('focus', () => {
    if (session) void checkRemoteLastRead()
  })
}
