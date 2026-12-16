import { Compass, LocateFixed, MapPin, Navigation, RotateCw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  bearingDirection,
  calculateQiblaBearing,
  distanceToKaaba,
  headingFromAlpha,
  type Coordinates,
} from '../lib/qibla'
import { PRAYER_CITIES, findCity } from '../prayer/prayerTimes'

interface QiblaCompassProps {
  onClose: () => void
}

type GeoStatus = 'idle' | 'locating' | 'ready' | 'error'
type SensorStatus = 'idle' | 'waiting' | 'active' | 'unsupported' | 'permission-needed' | 'denied'

const TURKIYE_CITIES = PRAYER_CITIES.filter((city) => city.group === 'turkiye')
const WORLD_CITIES = PRAYER_CITIES.filter((city) => city.group === 'dunya')

interface DeviceOrientationEventWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number
}

type DeviceOrientationEventStatic = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function hasOrientationPermissionRequest(): boolean {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return false
  return (
    typeof (DeviceOrientationEvent as DeviceOrientationEventStatic).requestPermission === 'function'
  )
}

function needsOrientationPermissionGate(): boolean {
  if (!isIosDevice()) return false
  return hasOrientationPermissionRequest()
}

function getScreenAngle(): number {
  const orientation = window.screen?.orientation
  if (orientation && typeof orientation.angle === 'number') return orientation.angle
  const legacy = (window as Window & { orientation?: number }).orientation
  return typeof legacy === 'number' ? legacy : 0
}

function geoErrorMessage(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Konum izni engellendi. Aşağıdan şehrinizi seçerek de Kıble yönünü görebilirsiniz.'
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return 'Konum bilgisi şu anda alınamıyor. GPS veya ağ bağlantınızı kontrol edip tekrar deneyin.'
  }
  if (error.code === error.TIMEOUT) {
    return 'Konum isteği zaman aşımına uğradı. Lütfen tekrar deneyin.'
  }
  return 'Konum alınamadı. Lütfen tekrar deneyin.'
}

const CARDINALS = [
  { label: 'K', x: 100, y: 22 },
  { label: 'D', x: 178, y: 104 },
  { label: 'G', x: 100, y: 186 },
  { label: 'B', x: 22, y: 104 },
]

export function QiblaCompass({ onClose }: QiblaCompassProps) {
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [geoStatus, setGeoStatus] = useState<GeoStatus>('idle')
  const [geoMessage, setGeoMessage] = useState<string | null>(null)
  const [geoDenied, setGeoDenied] = useState(false)
  const [locationLabel, setLocationLabel] = useState<string | null>(null)
  const [manualCityId, setManualCityId] = useState('')
  const [heading, setHeading] = useState<number | null>(null)
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>(() => {
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      return 'unsupported'
    }
    return needsOrientationPermissionGate() ? 'permission-needed' : 'idle'
  })

  const listeningRef = useRef(false)
  const sensorTimerRef = useRef<number | null>(null)
  const absoluteHandlerRef = useRef<(event: DeviceOrientationEvent) => void>(() => undefined)
  const relativeHandlerRef = useRef<(event: DeviceOrientationEvent) => void>(() => undefined)

  const needsIosPermission = needsOrientationPermissionGate()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoStatus('error')
      setGeoMessage('Bu tarayıcı konum servisini desteklemiyor.')
      return
    }
    // Kullanıcı tıklaması zinciri içinde beklemeden (await/setTimeout olmadan) senkron çağır.
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationLabel('Konumunuz')
        setGeoDenied(false)
        setGeoStatus('ready')
      },
      (error) => {
        setGeoStatus('error')
        setGeoDenied(error.code === 1 || error.code === error.PERMISSION_DENIED)
        setGeoMessage(geoErrorMessage(error))
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
    setGeoStatus('locating')
    setGeoMessage(null)
  }, [])

  const selectCity = useCallback((cityId: string) => {
    setManualCityId(cityId)
    if (!cityId) return
    const city = findCity(cityId)
    if (!city) return
    setCoords({ latitude: city.latitude, longitude: city.longitude })
    setLocationLabel(city.name)
    setGeoMessage(null)
    setGeoStatus('ready')
  }, [])

  const onOrientationAbsolute = useCallback((event: DeviceOrientationEvent) => {
    absoluteHandlerRef.current(event)
  }, [])

  const onOrientation = useCallback((event: DeviceOrientationEvent) => {
    relativeHandlerRef.current(event)
  }, [])

  const stopListening = useCallback(() => {
    listeningRef.current = false
    if (sensorTimerRef.current !== null) {
      window.clearTimeout(sensorTimerRef.current)
      sensorTimerRef.current = null
    }
    window.removeEventListener('deviceorientationabsolute', onOrientationAbsolute)
    window.removeEventListener('deviceorientation', onOrientation)
  }, [onOrientationAbsolute, onOrientation])

  const readHeading = useCallback(
    (event: DeviceOrientationEvent, absoluteSource: boolean): number | null => {
      const compassHeading = (event as DeviceOrientationEventWithCompass).webkitCompassHeading
      if (
        typeof compassHeading === 'number' &&
        Number.isFinite(compassHeading) &&
        compassHeading >= 0
      ) {
        return compassHeading
      }
      if (
        (absoluteSource || event.absolute === true) &&
        typeof event.alpha === 'number' &&
        Number.isFinite(event.alpha)
      ) {
        return headingFromAlpha(event.alpha, getScreenAngle())
      }
      return null
    },
    [],
  )

  const startListening = useCallback(() => {
    if (listeningRef.current) return
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      setSensorStatus('unsupported')
      return
    }

    let received = false
    const updateHeading = (event: DeviceOrientationEvent, absoluteSource: boolean) => {
      const next = readHeading(event, absoluteSource)
      if (next === null) return
      received = true
      if (sensorTimerRef.current !== null) {
        window.clearTimeout(sensorTimerRef.current)
        sensorTimerRef.current = null
      }
      setHeading(next)
      setSensorStatus('active')
    }

    absoluteHandlerRef.current = (event) => updateHeading(event, true)
    relativeHandlerRef.current = (event) => updateHeading(event, false)

    listeningRef.current = true
    setSensorStatus('waiting')
    window.addEventListener('deviceorientationabsolute', onOrientationAbsolute)
    window.addEventListener('deviceorientation', onOrientation)

    sensorTimerRef.current = window.setTimeout(() => {
      sensorTimerRef.current = null
      if (!received) setSensorStatus('unsupported')
    }, 1600)
  }, [onOrientation, onOrientationAbsolute, readHeading])

  // iOS dışındaki tarayıcılarda sensör dinleyicilerini doğrudan başlat.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      return () => stopListening()
    }
    if (needsIosPermission) return () => stopListening()
    const timer = window.setTimeout(() => startListening(), 0)
    return () => {
      window.clearTimeout(timer)
      stopListening()
    }
  }, [needsIosPermission, startListening, stopListening])

  const enableCompass = useCallback(async () => {
    const orientationApi = (
      typeof DeviceOrientationEvent === 'undefined'
        ? undefined
        : (DeviceOrientationEvent as DeviceOrientationEventStatic)
    )
    if (!orientationApi?.requestPermission) {
      startListening()
      return
    }
    try {
      const result = await orientationApi.requestPermission()
      if (result === 'granted') {
        startListening()
      } else {
        setSensorStatus('denied')
      }
    } catch {
      setSensorStatus('denied')
    }
  }, [startListening])

  // Konum ve iOS yön sensörü izinlerini aynı kullanıcı tıklaması zinciri içinde iste.
  const requestPermissions = useCallback(() => {
    requestLocation()
    if (hasOrientationPermissionRequest()) {
      void enableCompass()
    }
  }, [enableCompass, requestLocation])

  const bearing = coords ? calculateQiblaBearing(coords) : null
  const distance = coords ? distanceToKaaba(coords) : null
  const direction = bearing !== null ? bearingDirection(bearing) : null
  const roundedBearing = bearing !== null ? Math.round(bearing) % 360 : null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
        aria-label="Kıble pusulasını kapat"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="qibla-title"
        className="verse-sheet-enter relative flex max-h-[90dvh] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-gold-400/45 bg-cream shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="qibla-title" className="font-display text-lg font-semibold text-ink-950">
                Kıble Pusulası
              </h2>
              <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
                Kâbe yönü · {KAABA_LABEL}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Kıble pusulasını kapat"
            title="Kapat (Esc)"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {geoStatus === 'idle' && (
            <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-gold-400/35 bg-parchment-50 px-4 py-5 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold leading-5 text-ink-700">
                Kıble yönünü ve canlı pusulayı görmek için konum ve yön sensörü iznine ihtiyacımız
                var.
              </p>
              <button
                type="button"
                onClick={requestPermissions}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-4 py-2 text-xs font-bold text-cream shadow-sm transition hover:bg-emerald-mid"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                Konum ve Pusula İzni Ver
              </button>
            </div>
          )}

          {geoStatus === 'locating' && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-3 text-xs font-semibold text-ink-700"
            >
              <LocateFixed className="h-4 w-4 shrink-0 animate-pulse text-gold-600" aria-hidden="true" />
              Konumunuz alınıyor…
            </div>
          )}

          {geoStatus === 'error' && (
            <div className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-3">
              <p className="text-xs font-semibold leading-5 text-ink-700">{geoMessage}</p>
              <button
                type="button"
                onClick={requestLocation}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/20 bg-cream px-3 py-1.5 text-[0.7rem] font-bold text-emerald-deep transition hover:border-gold-400"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Tekrar dene
              </button>
            </div>
          )}

          {geoStatus === 'ready' && bearing !== null && roundedBearing !== null && (
            <>
              {locationLabel && (
                <p className="flex items-center justify-center gap-1.5 text-center text-[0.68rem] font-bold text-ink-500">
                  <MapPin className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                  Konum: <span className="text-ink-900">{locationLabel}</span>
                </p>
              )}
              {heading !== null && sensorStatus === 'active' ? (
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <svg
                      viewBox="0 0 200 200"
                      className="h-56 w-56 max-w-full"
                      role="img"
                      aria-label={`Kıble pusulası: cihaz yönü ${Math.round(heading)} derece, kıble yönü ${roundedBearing} derece`}
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="94"
                        fill="rgba(253, 250, 243, 0.85)"
                        stroke="rgba(199, 159, 81, 0.55)"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="84"
                        fill="none"
                        stroke="rgba(199, 159, 81, 0.28)"
                        strokeWidth="1"
                        strokeDasharray="2 5"
                      />
                      {/* Sabit üst gösterge: cihazın baktığı yön */}
                      <polygon points="100,4 94,15 106,15" fill="#0f4c3a" />
                      <g transform={`rotate(${-heading} 100 100)`}>
                        {Array.from({ length: 24 }, (_, index) => {
                          const angle = index * 15
                          return (
                            <line
                              key={angle}
                              x1="100"
                              y1="12"
                              x2="100"
                              y2={index % 6 === 0 ? 20 : 16}
                              stroke="rgba(86, 103, 93, 0.45)"
                              strokeWidth={index % 6 === 0 ? 1.6 : 1}
                              transform={`rotate(${angle} 100 100)`}
                            />
                          )
                        })}
                        {CARDINALS.map((cardinal) => (
                          <text
                            key={cardinal.label}
                            x={cardinal.x}
                            y={cardinal.y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="11"
                            fontWeight="800"
                            fill={cardinal.label === 'K' ? '#ad4d3d' : '#3c5046'}
                          >
                            {cardinal.label}
                          </text>
                        ))}

                        {/* Kıble ibresi: kuzeyden saat yönünde kıble açısında */}
                        <g transform={`rotate(${bearing} 100 100)`}>
                          <line
                            x1="100"
                            y1="132"
                            x2="100"
                            y2="40"
                            stroke="rgba(86, 103, 93, 0.25)"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          <line
                            x1="100"
                            y1="110"
                            x2="100"
                            y2="34"
                            stroke="#0f4c3a"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          <polygon points="100,24 92,43 108,43" fill="#c79f51" />
                          <rect
                            x="93"
                            y="58"
                            width="14"
                            height="14"
                            rx="2"
                            fill="#c79f51"
                            stroke="#fffdf8"
                            strokeWidth="1.5"
                            transform="rotate(-45 100 65)"
                          />
                        </g>
                      </g>
                      <circle cx="100" cy="100" r="7" fill="#fffdf8" stroke="#c79f51" strokeWidth="2" />
                      <circle cx="100" cy="100" r="2.5" fill="#0f4c3a" />
                    </svg>
                  </div>
                  <p className="mt-1 text-[0.68rem] font-semibold text-ink-500">
                    Cihaz yönü: <span className="tabular-nums text-ink-900">{Math.round(heading)}°</span>
                    {' · '}
                    Telefonu düz tutup ibreyi kıbleye çevirin.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-3">
                  {sensorStatus === 'permission-needed' && (
                    <>
                      <p className="text-xs font-semibold leading-5 text-ink-700">
                        Canlı pusula için cihaz yön sensörü izni gerekiyor.
                      </p>
                      <button
                        type="button"
                        onClick={() => void enableCompass()}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-3 py-1.5 text-[0.7rem] font-bold text-cream transition hover:bg-emerald-mid"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        Pusulayı Başlat
                      </button>
                    </>
                  )}
                  {sensorStatus === 'waiting' && (
                    <p className="flex items-center gap-2 text-xs font-semibold text-ink-700">
                      <Compass className="h-4 w-4 animate-pulse text-gold-600" aria-hidden="true" />
                      Yön sensörü dinleniyor…
                    </p>
                  )}
                  {sensorStatus === 'denied' && (
                    <p className="text-xs font-semibold leading-5 text-ink-700">
                      Yön sensörü izni verilmedi. Kıble açısını kuzeyden saat yönünde ölçerek
                      yönelebilirsiniz.
                    </p>
                  )}
                  {(sensorStatus === 'unsupported' || sensorStatus === 'idle') && (
                    <p className="flex items-start gap-2 text-xs font-semibold leading-5 text-ink-700">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                      Bu cihazda yön sensörü bulunamadı. Kıble yönünü açı ve tarifle
                      kullanabilirsiniz.
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-center">
                  <p className="text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
                    Kıble açısı
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-emerald-deep">
                    {roundedBearing}°
                  </p>
                  <p className="text-[0.62rem] font-semibold text-ink-500">
                    kuzeyden saat yönünde
                  </p>
                </div>
                <div className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5 text-center">
                  <p className="text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
                    Yön tarifi
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-bold capitalize text-emerald-deep">
                    {direction}
                  </p>
                  <p className="text-[0.62rem] font-semibold text-ink-500">
                    {distance !== null
                      ? `Kâbe yaklaşık ${Math.round(distance).toLocaleString('tr-TR')} km`
                      : 'Kâbe yönü'}
                  </p>
                </div>
              </div>

              <p className="rounded-xl border border-gold-400/25 bg-cream px-3 py-2 text-[0.68rem] font-medium leading-5 text-ink-500">
                Kuzeyi bulduğunuzda {direction} yönüne, kuzeyden saat yönünde{' '}
                <strong className="text-ink-900">{roundedBearing}°</strong> dönerek Kâbe'ye
                yönelebilirsiniz. Konumunuz yalnızca cihazınızda hesaplanır.
              </p>
            </>
          )}

          {geoDenied && (
            <div className="rounded-2xl border border-gold-400/35 bg-parchment-50 px-3 py-3">
              <p className="text-xs font-bold text-ink-900">Türkiye / Dünya Şehir Seçici</p>
              <p className="mt-0.5 text-[0.66rem] font-medium leading-4 text-ink-500">
                Konum izni engellendiyse ilinizi veya şehrinizi seçerek Kıble açısını
                görebilirsiniz.
              </p>
              <label className="mt-2 block">
                <span className="sr-only">Kıble için il veya şehir seç</span>
                <select
                  aria-label="Kıble için il veya şehir seç"
                  value={manualCityId}
                  onChange={(event) => selectCity(event.target.value)}
                  className="h-9 w-full rounded-xl border border-gold-400/35 bg-cream px-2.5 text-[0.7rem] font-bold text-ink-900 outline-none transition focus:border-emerald-mid focus:ring-2 focus:ring-emerald-soft"
                >
                  <option value="">İl / şehir seçin…</option>
                  <optgroup label="Türkiye">
                    {TURKIYE_CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Dünya">
                    {WORLD_CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

const KAABA_LABEL = '21.4225° K, 39.8262° D'
