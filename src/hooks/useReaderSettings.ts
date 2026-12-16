import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_RECITER_ID, isReciterId } from '../audio/reciters'
import { db } from '../db/database'

export type ReadingMode = 'mushaf' | 'scroll'
export type NotebookFont = 'caveat' | 'architects'
export type ThemePreference = 'light' | 'dark' | 'auto'

export interface ReaderSettings {
  readingMode: ReadingMode
  showMeal: boolean
  notebookFont: NotebookFont
  reciterId: string
  theme: ThemePreference
  followEnabled: boolean
  wakeLockEnabled: boolean
  colorLafzatullah: boolean
}

const DEFAULT_SETTINGS: ReaderSettings = {
  readingMode: 'mushaf',
  showMeal: true,
  notebookFont: 'caveat',
  reciterId: DEFAULT_RECITER_ID,
  theme: 'light',
  followEnabled: true,
  wakeLockEnabled: true,
  colorLafzatullah: true,
}

const SETTINGS_KEY = 'reader'

function normalize(value: unknown): ReaderSettings {
  if (!value || typeof value !== 'object') return DEFAULT_SETTINGS
  const candidate = value as Partial<ReaderSettings>
  const theme =
    candidate.theme === 'dark' || candidate.theme === 'auto' ? candidate.theme : 'light'
  return {
    readingMode: candidate.readingMode === 'scroll' ? 'scroll' : 'mushaf',
    showMeal: candidate.showMeal !== false,
    notebookFont: candidate.notebookFont === 'architects' ? 'architects' : 'caveat',
    reciterId: isReciterId(candidate.reciterId) ? candidate.reciterId : DEFAULT_RECITER_ID,
    theme,
    followEnabled: candidate.followEnabled !== false,
    wakeLockEnabled: candidate.wakeLockEnabled !== false,
    colorLafzatullah: candidate.colorLafzatullah !== false,
  }
}

export function useReaderSettings() {
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    db.settings
      .get(SETTINGS_KEY)
      .then((record) => {
        if (!active) return
        if (record) setSettings(normalize(record.value))
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoaded(true)
      })
    return () => {
      active = false
    }
  }, [])

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch }
      db.settings.put({ key: SETTINGS_KEY, value: next }).catch(() => undefined)
      return next
    })
  }, [])

  return { settings, updateSettings, loaded }
}
