import {
  Compass,
  LoaderCircle,
  LocateFixed,
  MapPin,
  MoonStar,
  RotateCw,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import {
  PRAYER_CITIES,
  formatCountdownLong,
  type ManualCity,
} from './prayerTimes'
import { usePrayerTimes } from './prayerTimesContext'

interface PrayerTimesModalProps {
  onClose: () => void
  onOpenQibla: () => void
}

function groupCities(group: ManualCity['group']): ManualCity[] {
  return PRAYER_CITIES.filter((city) => city.group === group)
}

export function PrayerTimesModal({ onClose, onOpenQibla }: PrayerTimesModalProps) {
  const {
    location,
    status,
    error,
    geoBusy,
    geoMessage,
    schedule,
    activeKey,
    requestGps,
    selectCity,
    retry,
  } = usePrayerTimes()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const cityValue =
    location?.source === 'manual' && location.id.startsWith('city:')
      ? location.id.slice('city:'.length)
      : ''
  const ready = status === 'ready' && schedule !== null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
        aria-label="Namaz vakitlerini kapat"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="prayer-times-title"
        className="verse-sheet-enter relative flex max-h-[90dvh] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-gold-400/45 bg-cream shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
              <MoonStar className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="prayer-times-title" className="font-display text-lg font-semibold text-ink-950">
                Namaz Vakitleri
              </h2>
              <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
                Diyanet usulü · Yerel vakitler
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Namaz vakitlerini kapat"
            title="Kapat (Esc)"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <div className="rounded-2xl border border-gold-400/30 bg-parchment-50 px-3 py-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
                  Seçili konum
                </p>
                <p
                  data-testid="prayer-location"
                  title={location?.label}
                  className="truncate text-sm font-bold text-ink-950"
                >
                  {location?.label ?? 'Konum seçilmedi'}
                </p>
                {ready && (
                  <p
                    data-testid="prayer-hijri"
                    className="mt-0.5 text-[0.68rem] font-bold text-gold-600"
                  >
                    Hicri · {schedule.hijriLabel}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={requestGps}
                disabled={geoBusy}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-deep/20 bg-cream px-3 text-[0.68rem] font-bold text-emerald-deep transition hover:border-gold-400 disabled:cursor-wait disabled:opacity-70"
              >
                {geoBusy ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {geoBusy ? 'Konum alınıyor…' : 'Konumumu Kullan'}
              </button>
              <label className="min-w-0 flex-1">
                <span className="sr-only">Şehir seç</span>
                <select
                  aria-label="Şehir seç"
                  value={cityValue}
                  onChange={(event) => {
                    if (event.target.value) selectCity(event.target.value)
                  }}
                  className="h-9 w-full rounded-xl border border-gold-400/35 bg-cream px-2.5 text-[0.68rem] font-bold text-ink-900 outline-none transition focus:border-emerald-mid focus:ring-2 focus:ring-emerald-soft"
                >
                  <option value="">Şehir seçin…</option>
                  <optgroup label="Türkiye">
                    {groupCities('turkiye').map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Dünya">
                    {groupCities('dunya').map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>

            {geoMessage && (
              <p
                role="status"
                className="mt-2 rounded-lg border border-gold-400/30 bg-cream px-2.5 py-2 text-[0.68rem] font-semibold leading-4 text-ink-700"
              >
                {geoMessage}
              </p>
            )}
          </div>

          {status === 'loading' && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-3 text-xs font-semibold text-ink-700"
            >
              <LoaderCircle
                className="h-4 w-4 shrink-0 animate-spin text-gold-600"
                aria-hidden="true"
              />
              Namaz vakitleri yükleniyor…
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-3">
              <p className="text-xs font-semibold leading-5 text-ink-700">
                {error ?? 'Namaz vakitleri yüklenemedi.'}
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/20 bg-cream px-3 py-1.5 text-[0.7rem] font-bold text-emerald-deep transition hover:border-gold-400"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Tekrar dene
              </button>
            </div>
          )}

          {ready && (
            <>
              <div className="rounded-2xl border border-gold-400/40 bg-gradient-to-l from-emerald-deep to-emerald-mid px-4 py-3.5 text-cream shadow-sm">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-gold-200/90">
                      Sıradaki vakit
                    </p>
                    <p
                      data-testid="prayer-next-name"
                      className="font-display text-xl font-semibold leading-tight"
                    >
                      {schedule.next.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-gold-200/90">
                      Kalan süre
                    </p>
                    <p
                      data-testid="prayer-countdown"
                      className="font-display text-2xl font-bold tabular-nums leading-tight"
                    >
                      {formatCountdownLong(schedule.remainingMs)}
                    </p>
                  </div>
                </div>
                <p className="mt-1.5 text-[0.64rem] font-semibold text-gold-200/90">
                  {schedule.next.time}
                  {schedule.nextIsTomorrow ? ' · Yarın' : ''} · Aktif vakit:{' '}
                  {schedule.active.name}
                </p>
              </div>

              <ul className="space-y-1.5" aria-label="Günün namaz vakitleri">
                {schedule.slots.map((slot) => {
                  const active = slot.key === activeKey
                  const next = !schedule.nextIsTomorrow && slot.key === schedule.next.key
                  return (
                    <li key={slot.key}>
                      <div
                        data-prayer={slot.key}
                        data-active={active ? 'true' : 'false'}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                          active
                            ? 'border-emerald-deep/30 bg-emerald-soft text-emerald-deep shadow-sm'
                            : 'border-gold-400/25 bg-parchment-50/70 text-ink-900'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? 'bg-emerald-deep' : 'bg-gold-400/55'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-bold">{slot.name}</span>
                          {active && (
                            <span className="rounded-full bg-emerald-deep px-1.5 py-0.5 text-[0.52rem] font-extrabold uppercase tracking-wide text-cream">
                              Aktif
                            </span>
                          )}
                          {next && !active && (
                            <span className="rounded-full border border-gold-400/40 px-1.5 py-0.5 text-[0.52rem] font-extrabold uppercase tracking-wide text-gold-600">
                              Sıradaki
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 text-sm font-extrabold tabular-nums ${
                            active ? 'text-emerald-deep' : 'text-ink-900'
                          }`}
                        >
                          {slot.time}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        <div className="shrink-0 border-t border-gold-400/25 bg-cream px-4 py-3">
          <button
            type="button"
            onClick={onOpenQibla}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-gold-400/35 bg-parchment-50 px-3 py-2.5 text-left transition hover:border-gold-400 hover:bg-cream"
          >
            <span className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-ink-950">Kıble Pusulası</span>
                <span className="block text-[0.64rem] font-semibold text-ink-500">
                  Kâbe yönünü tek tıkla bulun
                </span>
              </span>
            </span>
            <Compass className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  )
}
