import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudOff,
  LoaderCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CloudUser } from './googleAuth'
import type { CloudStatus } from './syncEngine'

interface CloudPanelProps {
  configured: boolean
  signedIn: boolean
  status: CloudStatus
  user: CloudUser | null
  lastSyncedAt: number | null
  error: string | null
  onClose: () => void
  onSignIn: () => Promise<boolean>
  onSignOut: () => void
  onSyncNow: () => Promise<boolean>
}

function formatSyncTime(timestamp: number) {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(timestamp))
  } catch {
    return new Date(timestamp).toLocaleString('tr-TR')
  }
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}

export function CloudPanel({
  configured,
  signedIn,
  status,
  user,
  lastSyncedAt,
  error,
  onClose,
  onSignIn,
  onSignOut,
  onSyncNow,
}: CloudPanelProps) {
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [onClose])

  const busy = status === 'connecting' || status === 'syncing'

  return (
    <section
      aria-label="Google Drive yedeği"
      className="fixed right-2.5 top-[calc(var(--reader-header-h)+0.45rem)] z-[60] max-h-[calc(100dvh-var(--reader-header-h)-1.4rem)] w-[calc(100vw-1.25rem)] max-w-[22rem] overflow-y-auto rounded-2xl border border-gold-400/45 bg-cream/97 shadow-[0_24px_60px_-24px_rgba(19,32,27,0.55)] backdrop-blur-xl sm:right-4 sm:w-[22rem]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-deep text-cream shadow-sm">
            <Cloud className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold text-ink-950">Google Drive Yedeği</p>
            <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
              İsteğe bağlı · Özel uygulama klasörü
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
          aria-label="Bulut panelini kapat"
          title="Kapat (Esc)"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3 px-4 py-3.5">
        {!online && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-amber-900"
          >
            <CloudOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Çevrimdışısınız. Yedekleme için internet bağlantısı gerekir.</span>
          </div>
        )}

        {!configured ? (
          <div className="rounded-xl border border-gold-400/30 bg-parchment-50/80 px-3 py-3 text-[0.74rem] font-semibold leading-5 text-ink-700">
            <p className="font-bold text-ink-900">Google girişi bu kurulumda yapılandırılmamış.</p>
            <p className="mt-1">
              Notlarınız, yer imleriniz ve okuma konumunuz yine de cihazınızda güvenle saklanır;
              tüm yerel özellikler çalışmaya devam eder.
            </p>
          </div>
        ) : signedIn ? (
          <>
            <div className="flex items-center gap-2.5 rounded-xl border border-gold-400/30 bg-parchment-50/80 px-3 py-2.5">
              {user?.picture ? (
                <img
                  src={user.picture}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full border border-gold-400/40"
                />
              ) : (
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-xs font-extrabold text-emerald-deep">
                  {(user?.name ?? user?.email ?? 'G').slice(0, 1).toLocaleUpperCase('tr')}
                </span>
              )}
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-bold text-ink-950">
                  {user?.name ?? 'Google hesabı'}
                </p>
                {user?.email && (
                  <p className="truncate text-[0.68rem] font-semibold text-ink-500">
                    {user.email}
                  </p>
                )}
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-red-800"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-deep/15 bg-emerald-soft/50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-emerald-deep">
                {busy ? (
                  <LoaderCircle className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {busy
                    ? 'Google Drive ile eşitleniyor…'
                    : lastSyncedAt
                      ? `Son yedek: ${formatSyncTime(lastSyncedAt)}`
                      : 'Hesap bağlı; ilk yedek bekleniyor.'}
                </span>
              </div>
            )}

            <p className="text-[0.72rem] font-medium leading-5 text-ink-700">
              Notlar, yer imleri ve son okuma konumu otomatik olarak yalnızca size ait Google
              Drive uygulama klasörüne yedeklenir.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void onSyncNow()}
                disabled={busy || !online}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-deep px-3 py-2 text-[0.72rem] font-bold text-cream shadow-sm transition hover:bg-emerald-mid disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Şimdi yedekle
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold-400/40 bg-parchment-50 px-3 py-2 text-[0.72rem] font-bold text-ink-700 transition hover:border-gold-500 hover:text-emerald-deep"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Çıkış
              </button>
            </div>
          </>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-50 px-3 py-2 text-[0.72rem] font-semibold leading-5 text-red-800"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <p className="text-[0.74rem] font-medium leading-5 text-ink-700">
              İsterseniz notlarınızı, yer imlerinizi ve son kaldığınız sayfayı Google hesabınızın
              özel uygulama klasörüne yedekleyin. Başka bir cihazda giriş yaptığınızda yedek
              otomatik olarak birleştirilir; diğer cihazda daha yeni bir okuma konumu varsa ekranı
              zorla değiştirmeden “Okumaya Devam Et” bildirimi gösterilir. Yerel kullanım her
              zaman açıktır.
            </p>

            <button
              type="button"
              onClick={() => void onSignIn()}
              disabled={busy || !online}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-deep/20 bg-white px-4 py-2.5 text-xs font-bold text-ink-900 shadow-sm transition hover:border-gold-400 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle className="h-4 w-4 animate-spin text-emerald-deep" aria-hidden="true" />
              ) : (
                <GoogleMark />
              )}
              {busy ? 'Google’a bağlanılıyor…' : 'Google ile giriş yap'}
            </button>
          </>
        )}

        <div className="flex items-start justify-between gap-2 border-t border-gold-400/20 pt-3 text-[0.66rem] font-semibold text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-deep" aria-hidden="true" />
            Yalnızca kendi Drive klasörünüz
          </span>
          <a
            href="/auth.html"
            className="shrink-0 text-emerald-deep underline decoration-gold-400/70 underline-offset-2 hover:text-gold-600"
          >
            Gizlilik
          </a>
        </div>
      </div>
    </section>
  )
}

export type { CloudStatus, CloudUser }
