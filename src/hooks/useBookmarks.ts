import { useCallback, useEffect, useState } from 'react'
import { subscribeSyncChanges } from '../cloud/syncBus'
import {
  addBookmark,
  deleteBookmark,
  listBookmarks,
  type BookmarkRecord,
  type NewBookmark,
} from '../db/database'

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([])
  const [loaded, setLoaded] = useState(false)

  const reload = useCallback(async () => {
    const items = await listBookmarks()
    setBookmarks(items)
    setLoaded(true)
  }, [])

  useEffect(() => {
    void reload()
    return subscribeSyncChanges((source) => {
      if (source === 'remote') void reload()
    })
  }, [reload])

  const add = useCallback(
    async (input: NewBookmark) => {
      const record = await addBookmark(input)
      await reload()
      return record
    },
    [reload],
  )

  const remove = useCallback(
    async (id: number) => {
      await deleteBookmark(id)
      await reload()
    },
    [reload],
  )

  return { bookmarks, loaded, add, remove, reload }
}
