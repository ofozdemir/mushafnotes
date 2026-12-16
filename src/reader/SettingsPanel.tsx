import {
  Check,
  Cloud,
  CloudOff,
  Compass,
  HelpCircle,
  Languages,
  Lightbulb,
  LoaderCircle,
  Monitor,
  Moon,
  MoonStar,
  NotebookPen,
  Sun,
  Volume2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { RECITERS } from '../audio/reciters'
import type { CloudStatus } from '../cloud/syncEngine'
import type { CloudUser } from '../cloud/googleAuth'
import type {
  NotebookFont,
  ReaderSettings,
  ThemePreference,
} from '../hooks/useReaderSettings'
import { PwaInstallCard } from './PwaInstallCard'

interface SettingsPanelProps {
  settings: ReaderSettings
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void
  onReciterChange: (reciterId: string) => void
  onToggleFollow: () => void
  cloudConfigured: boolean
  cloudSignedIn: boolean
  cloudStatus: CloudStatus
  cloudUser: CloudUser | null
  cloudLastSyncedAt: number | null
  onOpenCloud: () => void
  onOpenQibla: () => void
  onOpenPrayerTimes: () => void
  onClose: () => void
}

const themeOptions: Array<{
  id: ThemePreference
  label: string
  hint: string
  icon: typeof Sun
}> = [
  { id: 'light', label: 'Açık Tema', hint: 'Mushaf Krem', icon: Sun },
  { id: 'dark', label: 'Koyu Tema', hint: 'Gece Okuma', icon: Moon },
  { id: 'auto', label: 'Otomatik', hint: 'Sistem / Saat', icon: Monitor },
]

const fontOptions: Array<{ id: NotebookFont; label: string; className: string }> = [
  { id: 'caveat', label: 'Caveat', className: 'font-hand text-base' },
  { id: 'architects', label: 'Architects Daughter', className: 'font-hand-print text-xs' },
]

function cloudSummary(
  configured: boolean,
  signedIn: boolean,
  status: CloudStatus,
  user: CloudUser | null,
  lastSyncedAt: number | null,
) {
  if (!configured) return 'Bu kurulumda Google girişi yapılandırılmamış.'
  if (status === 'connecting') return 'Google hesabına bağlanılıyor…'
  if (status === 'syncing') return 'Google Drive ile eşitleniyor…'
  if (!signedIn) return 'Giriş yapılmadı; yerel veriler cihazda saklanıyor.'
  const who = user?.email ?? user?.name
  const syncText = lastSyncedAt
    ? `Son yedek: ${new Date(lastSyncedAt).toLocaleString('tr-TR')}`
    : 'İlk yedek bekleniyor.'
  return who ? `${who} · ${syncText}` : syncText
}

export function SettingsPanel({
  settings,
  onUpdateSettings,
  onReciterChange,
  onToggleFollow,
  cloudConfigured,
  cloudSignedIn,
  cloudStatus,
  cloudUser,
  cloudLastSyncedAt,
  onOpenCloud,
  onOpenQibla,
  onOpenPrayerTimes,
  onClose,
}: SettingsPanelProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const cloudBusy = cloudStatus === 'connecting' || cloudStatus === 'syncing'

  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-start sm:justify-end sm:p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
        aria-label="Ayarları kapat"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="relative flex max-h-[88dvh] w-full max-w-[26rem] flex-col overflow-hidden rounded-t-3xl border border-gold-400/45 bg-cream shadow-2xl sm:mt-[calc(var(--reader-header-h)+0.35rem)] sm:max-h-[calc(100dvh-var(--reader-header-h)-1rem)] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
          <div>
            <h2 id="settings-title" className="font-display text-lg font-semibold text-ink-950">
              Ayarlar
            </h2>
            <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
              Görünüm · Tilavet · Defter · Bulut
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Ayarları kapat"
            title="Kapat (Esc)"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div>
            <p className="mb-2 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
              Tema
            </p>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Tema seçimi">
              {themeOptions.map((option) => {
                const Icon = option.icon
                const active = settings.theme === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: option.id })}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-0.5 rounded-xl border px-1.5 py-2 text-center transition ${
                      active
                        ? 'border-emerald-deep/30 bg-emerald-soft text-emerald-deep shadow-sm'
                        : 'border-gold-400/30 bg-parchment-50 text-ink-700 hover:border-gold-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="text-[0.66rem] font-bold leading-tight">{option.label}</span>
                    <span className="text-[0.56rem] font-semibold leading-tight text-ink-500">
                      {option.hint}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ showMeal: !settings.showMeal })}
              aria-pressed={settings.showMeal}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400"
            >
              <span className="flex items-center gap-2.5">
                <Languages className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold text-ink-950">Türkçe meal</span>
                  <span className="block text-[0.64rem] font-semibold text-ink-500">
                    Ayetlerin altında satır arası meal
                  </span>
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                  settings.showMeal ? 'bg-emerald-deep' : 'bg-ink-500/30'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#fffdf8] shadow transition ${
                    settings.showMeal ? 'left-[1.15rem]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleFollow}
              aria-pressed={settings.followEnabled}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400"
            >
              <span className="flex items-center gap-2.5">
                <Volume2 className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold text-ink-950">Tilavet takibi</span>
                  <span className="block text-[0.64rem] font-semibold text-ink-500">
                    Okunan ayeti Mushaf ve akışta otomatik takip et
                  </span>
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                  settings.followEnabled ? 'bg-emerald-deep' : 'bg-ink-500/30'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#fffdf8] shadow transition ${
                    settings.followEnabled ? 'left-[1.15rem]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ wakeLockEnabled: !settings.wakeLockEnabled })}
              aria-pressed={settings.wakeLockEnabled}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400"
            >
              <span className="flex items-center gap-2.5">
                <Lightbulb className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold text-ink-950">
                    Okurken Ekranı Açık Tut
                  </span>
                  <span className="block text-[0.64rem] font-semibold text-ink-500">
                    Okuma sırasında ekranın kararmasını engelle
                  </span>
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                  settings.wakeLockEnabled ? 'bg-emerald-deep' : 'bg-ink-500/30'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#fffdf8] shadow transition ${
                    settings.wakeLockEnabled ? 'left-[1.15rem]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPrayerTimes}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400"
            >
              <span className="flex items-center gap-2.5">
                <MoonStar className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold text-ink-950">Namaz Vakitleri</span>
                  <span className="block text-[0.64rem] font-semibold text-ink-500">
                    Diyanet usulü günün vakitleri ve kalan süre
                  </span>
                </span>
              </span>
              <MoonStar className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenQibla}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400"
            >
              <span className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold text-ink-950">Kıble Pusulası</span>
                  <span className="block text-[0.64rem] font-semibold text-ink-500">
                    Konumunuza göre Kâbe yönünü bulun
                  </span>
                </span>
              </span>
              <Compass className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
            </button>
          </div>

          <div>
            <label
              htmlFor="settings-reciter"
              className="mb-1 block text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-500"
            >
              Hafız / Tilavet
            </label>
            <select
              id="settings-reciter"
              value={settings.reciterId}
              onChange={(event) => onReciterChange(event.target.value)}
              className="w-full rounded-xl border border-gold-400/35 bg-parchment-50 px-3 py-2.5 text-xs font-bold text-ink-900 outline-none transition focus:border-emerald-mid focus:ring-2 focus:ring-emerald-soft"
            >
              {RECITERS.map((reciter) => (
                <option key={reciter.id} value={reciter.id}>
                  {reciter.name} — {reciter.style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                Defter yazı tipi
              </p>
              <details className="group relative">
                <summary
                  className="inline-flex h-5 w-5 cursor-pointer list-none items-center justify-center rounded-full border border-gold-400/40 bg-parchment-50 text-ink-500 transition hover:border-gold-500 hover:text-emerald-deep [&::-webkit-details-marker]:hidden"
                  aria-label="Defter biçimlendirme ipucu"
                  title="Biçimlendirme ipucu"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                </summary>
                <div className="absolute right-0 top-7 z-10 w-64 rounded-xl border border-gold-400/40 bg-cream p-3 text-[0.62rem] leading-[1.15rem] text-ink-500 shadow-xl">
                  <p>
                    Biçimlendirme:{' '}
                    <code className="rounded bg-parchment-50 px-1 font-semibold text-emerald-deep">
                      *kalın*
                    </code>{' '}
                    <code className="rounded bg-parchment-50 px-1 font-semibold text-emerald-deep">
                      _italik_
                    </code>{' '}
                    <code className="rounded bg-parchment-50 px-1 font-semibold text-emerald-deep">
                      ~çizili~
                    </code>{' '}
                    <code className="rounded bg-parchment-50 px-1 font-semibold text-emerald-deep">
                      `vurgu`
                    </code>{' '}
                    <code className="rounded bg-parchment-50 px-1 font-semibold text-emerald-deep">
                      ==fosforlu==
                    </code>
                  </p>
                  <p className="mt-1">
                    Aktif satırda Ctrl/Cmd + B kalın, Ctrl/Cmd + I italik yapar.
                  </p>
                </div>
              </details>
            </div>
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Defter yazı tipi">
              {fontOptions.map((option) => {
                const active = settings.notebookFont === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onUpdateSettings({ notebookFont: option.id })}
                    aria-pressed={active}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 transition ${
                      active
                        ? 'border-emerald-deep/30 bg-emerald-soft text-emerald-deep'
                        : 'border-gold-400/30 bg-parchment-50 text-ink-700 hover:border-gold-400'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span className={`leading-none ${option.className}`}>{option.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-gold-400/30 bg-parchment-50 p-3">
            <div className="flex items-start gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                {cloudBusy ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : cloudConfigured ? (
                  <Cloud className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <CloudOff className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink-950">
                  Google Drive yedeği{' '}
                  <span className="text-[0.62rem] font-extrabold uppercase tracking-wide text-gold-600">
                    {cloudSignedIn ? 'Bağlı' : 'İsteğe bağlı'}
                  </span>
                </p>
                <p className="mt-0.5 break-words text-[0.66rem] font-semibold leading-4 text-ink-500">
                  {cloudSummary(
                    cloudConfigured,
                    cloudSignedIn,
                    cloudStatus,
                    cloudUser,
                    cloudLastSyncedAt,
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCloud}
              className="mt-2.5 w-full rounded-full border border-emerald-deep/20 bg-cream px-3 py-2 text-[0.7rem] font-bold text-emerald-deep transition hover:border-gold-400"
            >
              Bulut yedeğini {cloudSignedIn ? 'yönet' : 'aç'}
            </button>
          </div>

          <PwaInstallCard />
        </div>
      </section>
    </div>
  )
}
