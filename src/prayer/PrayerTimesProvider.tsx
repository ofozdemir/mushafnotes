import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { PrayerCalendarRecord } from '../db/database'
import {
  computePrayerSchedule,
  fetchPrayerCalendar,
  findCity,
  geolocationErrorMessage,
  getDateKeyInTimeZone,
  getPeriodInTimeZone,
  locationFromCity,
  prayerCalendarKey,
  readSavedPrayerLocation,
  reverseGeocodeLocation,
  savePrayerLocation,
  type PrayerLocation,
} from './prayerTimes'
import {
  PrayerTimesContext,
  type PrayerTimesContextValue,
  type PrayerTimesStatus,
} from './prayerTimesContext'

export function PrayerTimesProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<PrayerLocation | null>(() =>
    readSavedPrayerLocation(),
  )
  const [calendar, setCalendar] = useState<PrayerCalendarRecord | null>(null)
  const [nextCalendar, setNextCalendar] = useState<PrayerCalendarRecord | null>(null)
  const [error, setError] = useState<{ key: string; message: string } | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [geoBusy, setGeoBusy] = useState(false)
  const [geoMessage, setGeoMessage] = useState<string | null>(null)
  const [retryNonce, setRetryNonce] = useState(0)
  const gpsRequestRef = useRef(0)

  const period = getPeriodInTimeZone(new Date(now), location?.timezone)
  const desiredKey = location
    ? prayerCalendarKey(period.year, period.month, location.latitude, location.longitude)
    : null

  const activeCalendar =
    location && calendar && calendar.key === desiredKey ? calendar : null
  const activeError = error && error.key === desiredKey ? error.message : null
  const status: PrayerTimesStatus = !location
    ? 'needs-location'
    : activeError
      ? 'error'
      : activeCalendar
        ? 'ready'
        : 'loading'

  const requestGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoMessage('Bu tarayıcı konum servisini desteklemiyor. Şehrinizi seçebilirsiniz.')
      return
    }
    const requestId = gpsRequestRef.current + 1
    gpsRequestRef.current = requestId
    setGeoBusy(true)
    setGeoMessage(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        void (async () => {
          let label = ''
          try {
            label = await reverseGeocodeLocation(latitude, longitude)
          } catch {
            label = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`
          }
          if (gpsRequestRef.current !== requestId) return
          const nextLocation: PrayerLocation = {
            id: `gps:${latitude.toFixed(3)}:${longitude.toFixed(3)}`,
            label,
            latitude,
            longitude,
            source: 'gps',
          }
          savePrayerLocation(nextLocation)
          setError(null)
          setNow(Date.now())
          setLocation(nextLocation)
          setGeoBusy(false)
        })()
      },
      (geoError) => {
        if (gpsRequestRef.current !== requestId) return
        setGeoBusy(false)
        setGeoMessage(geolocationErrorMessage(geoError))
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    )
  }, [])

  const selectCity = useCallback((cityId: string) => {
    const city = findCity(cityId)
    if (!city) return
    gpsRequestRef.current += 1
    setGeoBusy(false)
    setGeoMessage(null)
    setError(null)
    setNow(Date.now())
    const nextLocation = locationFromCity(city)
    savePrayerLocation(nextLocation)
    setLocation(nextLocation)
  }, [])

  const retry = useCallback(() => {
    setError(null)
    setRetryNonce((value) => value + 1)
  }, [])

  // Kayıtlı konum yoksa açılışta bir kez düşük hassasiyetle konum istenir.
  useEffect(() => {
    if (location) return
    const timer = window.setTimeout(() => requestGps(), 0)
    return () => window.clearTimeout(timer)
  }, [location, requestGps])

  // Saniyelik canlı geri sayım zamanı.
  useEffect(() => {
    if (!location) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [location])

  // Seçili konum ve ay için aylık takvimi IndexedDB önbelleğinden ya da API'den yükle.
  useEffect(() => {
    if (!location || !desiredKey) return
    let active = true
    const { year, month } = period
    fetchPrayerCalendar(location, year, month)
      .then((record) => {
        if (!active) return
        setCalendar(record)
        setError(null)
        setNow(Date.now())
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError({
          key: desiredKey,
          message:
            loadError instanceof Error
              ? loadError.message
              : 'Namaz vakitleri yüklenemedi. Lütfen tekrar deneyin.',
        })
      })
    return () => {
      active = false
    }
    // period yıl/ayı desiredKey içinde kodludur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desiredKey, location, retryNonce])

  const onLastCalendarDay = useMemo(() => {
    if (!activeCalendar) return false
    const todayKey = getDateKeyInTimeZone(new Date(now), activeCalendar.timezone)
    const lastDay = activeCalendar.days[activeCalendar.days.length - 1]?.date
    return Boolean(lastDay && todayKey >= lastDay)
  }, [activeCalendar, now])

  // Ayın son gününde yatsıdan sonra yarınki imsak için sonraki ayı hazırla.
  useEffect(() => {
    if (!activeCalendar || !location || !onLastCalendarDay) return
    const nextYear = activeCalendar.month === 12 ? activeCalendar.year + 1 : activeCalendar.year
    const nextMonth = activeCalendar.month === 12 ? 1 : activeCalendar.month + 1
    let active = true
    fetchPrayerCalendar(location, nextYear, nextMonth)
      .then((record) => {
        if (active) setNextCalendar(record)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [activeCalendar, location, onLastCalendarDay])

  const compatibleNextCalendar =
    activeCalendar &&
    nextCalendar &&
    nextCalendar.latitude === activeCalendar.latitude &&
    nextCalendar.longitude === activeCalendar.longitude
      ? nextCalendar
      : null

  const schedule = useMemo(() => {
    if (!activeCalendar) return null
    return computePrayerSchedule(activeCalendar, now, compatibleNextCalendar)
  }, [activeCalendar, compatibleNextCalendar, now])

  const value = useMemo<PrayerTimesContextValue>(
    () => ({
      location,
      status,
      error: activeError,
      geoBusy,
      geoMessage,
      today: schedule?.today ?? null,
      schedule,
      activeKey: schedule?.activeKey ?? null,
      requestGps,
      selectCity,
      retry,
    }),
    [
      location,
      status,
      activeError,
      geoBusy,
      geoMessage,
      schedule,
      requestGps,
      selectCity,
      retry,
    ],
  )

  return <PrayerTimesContext.Provider value={value}>{children}</PrayerTimesContext.Provider>
}
