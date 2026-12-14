import type { ReadingMode } from '../hooks/useReaderSettings'
import { PAGE_COUNT, SURAH_COUNT } from './quran'

export interface ReaderRoute {
  mode?: ReadingMode
  page?: number
  surah?: number
  targetVerse?: string
}

const clampPage = (value: number) => Math.min(PAGE_COUNT, Math.max(1, Math.round(value)))
const clampSurah = (value: number) => Math.min(SURAH_COUNT, Math.max(1, Math.round(value)))

export function parseReaderRoute(pathname: string, search: string): ReaderRoute | null {
  const surahMatch = pathname.match(/^\/sure\/(\d+)\/?$/)
  if (surahMatch) {
    const surah = Number(surahMatch[1])
    if (surah >= 1 && surah <= SURAH_COUNT) {
      const params = new URLSearchParams(search)
      return { mode: 'scroll', surah, targetVerse: params.get('ayet') ?? undefined }
    }
    return null
  }

  const pageMatch = pathname.match(/^\/oku\/sayfa\/(\d+)\/?$/)
  if (pageMatch) {
    const page = Number(pageMatch[1])
    if (page >= 1 && page <= PAGE_COUNT) {
      return { mode: 'mushaf', page }
    }
    return null
  }

  if (pathname === '/oku' || pathname === '/oku/') {
    const params = new URLSearchParams(search)
    const modeParam = params.get('mod')
    const route: ReaderRoute = {}
    if (modeParam === 'scroll' || modeParam === 'mushaf') route.mode = modeParam
    const pageParam = Number(params.get('sayfa'))
    if (route.mode !== 'scroll' && Number.isFinite(pageParam) && pageParam >= 1) {
      route.mode = 'mushaf'
      route.page = clampPage(pageParam)
    }
    const surahParam = Number(params.get('sure'))
    if (route.mode !== 'mushaf' && Number.isFinite(surahParam) && surahParam >= 1) {
      route.mode = 'scroll'
      route.surah = clampSurah(surahParam)
    }
    if (route.mode === 'scroll' && params.get('ayet')) route.targetVerse = params.get('ayet') ?? undefined
    return route
  }

  return null
}

export function isReaderPath(pathname: string, search = '') {
  return parseReaderRoute(pathname, search) !== null
}
