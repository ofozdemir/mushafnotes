import { useEffect, useState } from 'react'
import type { ThemePreference } from './useReaderSettings'

export type ResolvedTheme = 'light' | 'dark'

const DARK_START_HOUR = 19
const DARK_END_HOUR = 6

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') return preference
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  const hour = new Date().getHours()
  const nightByClock = hour >= DARK_START_HOUR || hour < DARK_END_HOUR
  return prefersDark || nightByClock ? 'dark' : 'light'
}

function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#111a16' : '#f6f2e6')
}

export function useTheme(preference: ThemePreference): ResolvedTheme {
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveTheme(preference))

  useEffect(() => {
    const update = () => {
      const next = resolveTheme(preference)
      applyTheme(next)
      setResolved(next)
    }
    update()

    if (preference !== 'auto') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', update)
    const timer = window.setInterval(update, 60_000)
    return () => {
      media.removeEventListener('change', update)
      window.clearInterval(timer)
    }
  }, [preference])

  return resolved
}
