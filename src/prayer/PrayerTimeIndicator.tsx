import { formatCountdownCompact } from './prayerTimes'
import { MosqueDomeMinaretIcon } from './MosqueDomeMinaretIcon'
import { usePrayerTimes } from './prayerTimesContext'

interface PrayerTimeIndicatorProps {
  open: boolean
  onOpen: () => void
}

export function PrayerTimeIndicator({ open, onOpen }: PrayerTimeIndicatorProps) {
  const { schedule, status, geoBusy } = usePrayerTimes()
  const ready = status === 'ready' && schedule !== null
  const label = ready
    ? `${schedule.next.name} · ${formatCountdownCompact(schedule.remainingMs)}`
    : status === 'loading' || geoBusy
      ? 'Vakitler…'
      : 'Vakitler'
  const accessibleLabel = ready
    ? `Namaz vakitleri: sıradaki vakit ${schedule.next.name}, kalan ${formatCountdownCompact(schedule.remainingMs)}`
    : 'Namaz vakitlerini aç'

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      className={`reader-prayer-chip reader-icon-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition landscape:w-auto landscape:justify-start landscape:gap-1.5 landscape:px-2.5 sm:w-auto sm:justify-start sm:gap-1.5 sm:px-2.5 ${
        open
          ? 'border-emerald-deep/25 bg-emerald-soft/80 text-emerald-deep'
          : 'border-emerald-deep/12 bg-cream/80 text-ink-700 hover:border-gold-400 hover:text-emerald-deep'
      }`}
    >
      <MosqueDomeMinaretIcon className="h-3.5 w-3.5 shrink-0 text-gold-600" />
      <span className="reader-prayer-label hidden whitespace-nowrap text-[0.66rem] font-bold tabular-nums landscape:inline sm:inline">
        {label}
      </span>
    </button>
  )
}
