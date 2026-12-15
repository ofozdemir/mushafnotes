import { useCallback, useEffect, useRef, useState } from 'react'
import { subscribeSyncChanges } from '../cloud/syncBus'
import { getNotesForPage, replacePageNotes, saveNote } from '../db/database'

interface PendingWrite {
  page: number
  line: number
  text: string
  timer: number
}

const DEBOUNCE_MS = 450

export function usePageNotes(page: number) {
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [loaded, setLoaded] = useState(false)
  const pendingRef = useRef(new Map<string, PendingWrite>())

  const flushKey = useCallback((key: string) => {
    const item = pendingRef.current.get(key)
    if (!item) return
    window.clearTimeout(item.timer)
    pendingRef.current.delete(key)
    void saveNote(item.page, item.line, item.text)
  }, [])

  const flushLine = useCallback(
    (targetPage: number, line: number) => {
      flushKey(`${targetPage}:${line}`)
    },
    [flushKey],
  )

  const flushAll = useCallback(() => {
    for (const key of Array.from(pendingRef.current.keys())) flushKey(key)
  }, [flushKey])

  // Sayfa değişiminde önceki sayfanın bekleyen yazımlarını kaydet.
  useEffect(() => {
    return () => flushAll()
  }, [page, flushAll])

  // Sayfa notlarını yükle.
  useEffect(() => {
    let active = true
    setLoaded(false)
    getNotesForPage(page)
      .then((records) => {
        if (!active) return
        const map: Record<number, string> = {}
        for (const record of records) map[record.line] = record.text
        setNotes(map)
        setLoaded(true)
      })
      .catch(() => {
        if (!active) return
        setNotes({})
        setLoaded(true)
      })
    return () => {
      active = false
    }
  }, [page])

  // Buluttan gelen not güncellemelerini yansıt; aktif yazım varsa bekle.
  useEffect(() => {
    let active = true
    const unsubscribe = subscribeSyncChanges((source) => {
      if (source !== 'remote' || pendingRef.current.size > 0) return
      getNotesForPage(page)
        .then((records) => {
          if (!active) return
          const map: Record<number, string> = {}
          for (const record of records) map[record.line] = record.text
          setNotes(map)
        })
        .catch(() => undefined)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [page])

  const setLine = useCallback((line: number, text: string) => {
    setNotes((previous) => {
      const next = { ...previous }
      if (text.trim()) next[line] = text
      else delete next[line]
      return next
    })
    const key = `${page}:${line}`
    const existing = pendingRef.current.get(key)
    if (existing) window.clearTimeout(existing.timer)
    const timer = window.setTimeout(() => {
      pendingRef.current.delete(key)
      void saveNote(page, line, text)
    }, DEBOUNCE_MS)
    pendingRef.current.set(key, { page, line, text, timer })
  }, [page])

  const replaceNotes = useCallback(
    (nextNotes: Record<number, string>) => {
      const prefix = `${page}:`
      for (const [key, item] of Array.from(pendingRef.current.entries())) {
        if (key.startsWith(prefix)) {
          window.clearTimeout(item.timer)
          pendingRef.current.delete(key)
        }
      }
      setNotes(nextNotes)
      void replacePageNotes(page, nextNotes)
    },
    [page],
  )

  return { notes, loaded, setLine, flushLine, replaceNotes }
}
