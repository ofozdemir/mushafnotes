export interface CloudUser {
  name?: string
  email?: string
  picture?: string
}

export interface StoredSession {
  accessToken: string
  expiresAt: number
  user?: CloudUser
}

interface TokenResponse {
  access_token?: string
  expires_in?: number | string
  error?: string
  error_description?: string
}

interface TokenClient {
  requestAccessToken: (overrides?: { prompt?: string }) => void
}

interface GoogleOAuth2 {
  initTokenClient: (config: {
    client_id: string
    scope: string
    callback: (response: TokenResponse) => void
    error_callback?: (error: { type?: string; message?: string }) => void
  }) => TokenClient
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: GoogleOAuth2
      }
    }
  }
}

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'
const SESSION_STORAGE_KEY = 'mushafnotes.cloud.session'
const SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.appdata',
].join(' ')

let scriptPromise: Promise<void> | null = null

export const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim()
export const isGoogleConfigured = googleClientId.length > 0

function readSession(): StoredSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredSession>
    if (
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken ||
      typeof parsed.expiresAt !== 'number' ||
      !Number.isFinite(parsed.expiresAt)
    ) {
      return null
    }
    return {
      accessToken: parsed.accessToken,
      expiresAt: parsed.expiresAt,
      user: parsed.user,
    }
  } catch {
    return null
  }
}

export function loadStoredSession(): StoredSession | null {
  const session = readSession()
  if (!session) return null
  if (session.expiresAt <= Date.now() + 60_000) {
    clearStoredSession()
    return null
  }
  return session
}

export function storeSession(session: StoredSession) {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Oturum yalnızca bellekte tutulmaya devam eder.
  }
}

export function clearStoredSession() {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Depolama erişilemezse yut.
  }
}

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`,
    )
    const script = existing ?? document.createElement('script')
    script.src = GIS_SCRIPT_SRC
    script.async = true
    script.defer = true

    const timeout = window.setTimeout(() => {
      reject(new Error('Google giriş servisi zaman aşımına uğradı.'))
    }, 15_000)

    const settle = (ok: boolean) => {
      window.clearTimeout(timeout)
      if (ok && window.google?.accounts?.oauth2) resolve()
      else reject(new Error('Google giriş servisi yüklenemedi.'))
    }

    if (existing) {
      if (window.google?.accounts?.oauth2) {
        window.clearTimeout(timeout)
        resolve()
        return
      }
      existing.addEventListener('load', () => settle(true), { once: true })
      existing.addEventListener('error', () => settle(false), { once: true })
      return
    }

    script.addEventListener('load', () => settle(true), { once: true })
    script.addEventListener('error', () => settle(false), { once: true })
    document.head.appendChild(script)
  }).catch((error) => {
    scriptPromise = null
    throw error
  })

  return scriptPromise
}

export interface TokenResult {
  accessToken: string
  expiresAt: number
}

export async function requestAccessToken(prompt: 'select_account' | '' = 'select_account') {
  if (!isGoogleConfigured) {
    throw new Error('Google girişi bu kurulumda yapılandırılmamış.')
  }
  await loadGoogleScript()
  const oauth2 = window.google?.accounts?.oauth2
  if (!oauth2) throw new Error('Google giriş servisi kullanılamıyor.')

  return new Promise<TokenResult>((resolve, reject) => {
    let settled = false
    const finish = (fn: () => void) => {
      if (settled) return
      settled = true
      fn()
    }

    const client = oauth2.initTokenClient({
      client_id: googleClientId,
      scope: SCOPES,
      callback: (response) => {
        if (response.error || !response.access_token) {
          const cancelled = response.error === 'access_denied' || response.error === 'popup_closed'
          finish(() =>
            reject(
              new Error(
                cancelled
                  ? 'Google girişi iptal edildi.'
                  : (response.error_description ?? 'Google girişi tamamlanamadı.'),
              ),
            ),
          )
          return
        }
        const lifetimeSeconds = Number(response.expires_in)
        const seconds = Number.isFinite(lifetimeSeconds) && lifetimeSeconds > 0 ? lifetimeSeconds : 3600
        finish(() =>
          resolve({
            accessToken: response.access_token as string,
            expiresAt: Date.now() + seconds * 1000,
          }),
        )
      },
      error_callback: (error) => {
        const cancelled = error.type === 'popup_closed' || error.type === 'popup_failed_to_open'
        finish(() =>
          reject(
            new Error(
              cancelled
                ? 'Google giriş penceresi kapatıldı veya açılamadı.'
                : (error.message ?? 'Google girişi başlatılamadı.'),
            ),
          ),
        )
      },
    })

    try {
      client.requestAccessToken({ prompt })
    } catch (error) {
      finish(() =>
        reject(error instanceof Error ? error : new Error('Google girişi başlatılamadı.')),
      )
    }
  })
}

export async function fetchUserInfo(accessToken: string): Promise<CloudUser | undefined> {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!response.ok) return undefined
    const data = (await response.json()) as Record<string, unknown>
    return {
      name: typeof data.name === 'string' ? data.name : undefined,
      email: typeof data.email === 'string' ? data.email : undefined,
      picture: typeof data.picture === 'string' ? data.picture : undefined,
    }
  } catch {
    return undefined
  }
}

export async function revokeToken(accessToken: string): Promise<void> {
  try {
    await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(accessToken)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  } catch {
    // İptal başarısız olsa da yerel oturum kapatılır.
  }
}
