import { useEffect, useState } from 'react'

export type SplashPhase = 'visible' | 'leaving' | 'hidden'

const MIN_VISIBLE_MS = 1500
const MAX_FONT_WAIT_MS = 2200
const LEAVE_MS = 650

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

/**
 * Splash ekranını uygulama hazır olana kadar yönetir.
 * En az 1,5 sn görünür; yazı tipleri en fazla 2,2 sn beklenir; ardından yumuşakça kapanır.
 */
export function useAppReady() {
  const [phase, setPhase] = useState<SplashPhase>('visible')

  useEffect(() => {
    let active = true
    let leaveTimer: number | undefined

    const fontsReady =
      'fonts' in document
        ? Promise.race([document.fonts.ready.then(() => undefined), wait(MAX_FONT_WAIT_MS)])
        : Promise.resolve()

    const minimumVisible = wait(MIN_VISIBLE_MS)

    Promise.all([fontsReady, minimumVisible]).then(() => {
      if (!active) return

      setPhase('leaving')
      leaveTimer = window.setTimeout(() => {
        if (active) setPhase('hidden')
      }, LEAVE_MS)
    })

    return () => {
      active = false
      if (leaveTimer !== undefined) window.clearTimeout(leaveTimer)
    }
  }, [])

  return {
    phase,
    showSplash: phase !== 'hidden',
    isReady: phase === 'hidden',
  }
}
