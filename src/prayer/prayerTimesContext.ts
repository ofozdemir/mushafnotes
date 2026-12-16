import { createContext, useContext } from 'react'
import type { PrayerDayRecord, PrayerTimeKey } from '../db/database'
import type { PrayerLocation, PrayerSchedule } from './prayerTimes'

export type PrayerTimesStatus = 'needs-location' | 'loading' | 'ready' | 'error'

export interface PrayerTimesContextValue {
  location: PrayerLocation | null
  status: PrayerTimesStatus
  error: string | null
  geoBusy: boolean
  geoMessage: string | null
  today: PrayerDayRecord | null
  schedule: PrayerSchedule | null
  activeKey: PrayerTimeKey | null
  requestGps: () => void
  selectCity: (cityId: string) => void
  retry: () => void
}

export const PrayerTimesContext = createContext<PrayerTimesContextValue | null>(null)

export function usePrayerTimes(): PrayerTimesContextValue {
  const context = useContext(PrayerTimesContext)
  if (!context) {
    throw new Error('usePrayerTimes, PrayerTimesProvider içinde kullanılmalıdır.')
  }
  return context
}
