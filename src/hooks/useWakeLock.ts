import { useCallback, useEffect, useRef, useState } from 'react'

interface WakeLockState {
  supported: boolean
  active: boolean
}

function isWakeLockSupported(): boolean {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator
}

/**
 * Okurken ekranın kararmasını engeller.
 * - Kullanıcı tercihi kapalıysa veya sekme arka plandaysa kilidi bırakır.
 * - Sekme yeniden görünür olduğunda (`visibilitychange`) kilidi tekrar talep eder.
 */
export function useWakeLock(enabled: boolean): WakeLockState {
  const [supported] = useState(isWakeLockSupported)
  const [active, setActive] = useState(false)
  const sentinelRef = useRef<WakeLockSentinel | null>(null)
  const enabledRef = useRef(enabled)
  const requestIdRef = useRef(0)

  const release = useCallback(() => {
    requestIdRef.current += 1
    const sentinel = sentinelRef.current
    sentinelRef.current = null
    const finish = () => setActive(false)
    if (sentinel && !sentinel.released) {
      void sentinel
        .release()
        .catch(() => undefined)
        .finally(finish)
    } else {
      void Promise.resolve().then(finish)
    }
  }, [])

  const acquire = useCallback(async () => {
    if (!supported || !enabledRef.current) return
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return
    const existing = sentinelRef.current
    if (existing && !existing.released) return

    const requestId = ++requestIdRef.current
    try {
      const sentinel = await navigator.wakeLock.request('screen')
      if (
        requestId !== requestIdRef.current ||
        !enabledRef.current ||
        document.visibilityState !== 'visible'
      ) {
        void sentinel.release().catch(() => undefined)
        return
      }
      sentinelRef.current = sentinel
      setActive(true)
      sentinel.addEventListener('release', () => {
        if (sentinelRef.current !== sentinel) return
        sentinelRef.current = null
        setActive(false)
      })
    } catch {
      if (requestId === requestIdRef.current) setActive(false)
    }
  }, [supported])

  useEffect(() => {
    enabledRef.current = enabled
    if (!supported) return

    if (!enabled) {
      release()
      return
    }

    const timer = window.setTimeout(() => void acquire(), 0)

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void acquire()
      } else {
        release()
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      release()
    }
  }, [enabled, supported, acquire, release])

  return { supported, active }
}
