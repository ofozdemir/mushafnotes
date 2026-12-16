import {
  bookmarkTombstoneKey,
  createUid,
  db,
  noteTombstoneKey,
  type BookmarkRecord,
  type NoteRecord,
} from '../db/database'
import type { LastRead } from '../lib/lastRead'

export interface CloudNote {
  page: number
  line: number
  text: string
  updatedAt: number
}

export interface CloudBookmark {
  uid: string
  name: string
  page: number
  surah?: number
  verseKey?: string
  line?: number
  createdAt: number
  updatedAt?: number
}

export interface CloudProgress {
  page: number
  surah?: number
  verseKey?: string
  updatedAt: number
}

export type CloudLastRead = LastRead

export interface CloudTombstones {
  notes: Record<string, number>
  bookmarks: Record<string, number>
}

export interface CloudBackup {
  version: 1
  app: 'mushafnotes'
  updatedAt: string
  notes: CloudNote[]
  bookmarks: CloudBookmark[]
  readingProgress?: CloudProgress
  lastRead?: CloudLastRead
  tombstones: CloudTombstones
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

function readTombstoneMap(value: unknown, legacyPrefix: string): Record<string, number> {
  if (!isRecord(value)) return {}
  const result: Record<string, number> = {}
  for (const [key, stamp] of Object.entries(value)) {
    if (!isFiniteNumber(stamp)) continue
    result[key.startsWith(legacyPrefix) ? key.slice(legacyPrefix.length) : key] = stamp
  }
  return result
}

function readTombstones(value: unknown): CloudTombstones {
  if (!isRecord(value) || (value.notes === undefined && value.bookmarks === undefined)) {
    // Önceki biçimde düz anahtarlar kullanılmış olabilir.
    return {
      notes: readTombstoneMap(value, 'note:'),
      bookmarks: readTombstoneMap(value, 'bookmark:'),
    }
  }
  return {
    notes: readTombstoneMap(value.notes, 'note:'),
    bookmarks: readTombstoneMap(value.bookmarks, 'bookmark:'),
  }
}

export function emptyTombstones(): CloudTombstones {
  return { notes: {}, bookmarks: {} }
}

export function parseCloudBackup(value: unknown): CloudBackup | null {
  if (!isRecord(value)) return null
  if (!Array.isArray(value.notes) || !Array.isArray(value.bookmarks)) return null

  const notes: CloudNote[] = []
  for (const item of value.notes) {
    if (!isRecord(item)) continue
    if (
      !isFiniteNumber(item.page) ||
      !isFiniteNumber(item.line) ||
      !isFiniteNumber(item.updatedAt) ||
      typeof item.text !== 'string'
    ) {
      continue
    }
    notes.push({
      page: Math.round(item.page),
      line: Math.round(item.line),
      text: item.text,
      updatedAt: item.updatedAt,
    })
  }

  const bookmarks: CloudBookmark[] = []
  for (const item of value.bookmarks) {
    if (!isRecord(item)) continue
    if (
      typeof item.name !== 'string' ||
      !isFiniteNumber(item.page) ||
      !isFiniteNumber(item.createdAt)
    ) {
      continue
    }
    const fallbackUid = `legacy:${item.name}:${item.page}:${item.verseKey ?? ''}:${item.line ?? ''}`
    bookmarks.push({
      uid: typeof item.uid === 'string' && item.uid ? item.uid : fallbackUid,
      name: item.name,
      page: Math.round(item.page),
      surah: isFiniteNumber(item.surah) ? Math.round(item.surah) : undefined,
      verseKey: typeof item.verseKey === 'string' ? item.verseKey : undefined,
      line: isFiniteNumber(item.line) ? Math.round(item.line) : undefined,
      createdAt: item.createdAt,
      updatedAt: isFiniteNumber(item.updatedAt) ? item.updatedAt : item.createdAt,
    })
  }

  let readingProgress: CloudProgress | undefined
  const progress = value.readingProgress
  if (
    isRecord(progress) &&
    isFiniteNumber(progress.page) &&
    isFiniteNumber(progress.updatedAt)
  ) {
    readingProgress = {
      page: Math.round(progress.page),
      surah: isFiniteNumber(progress.surah) ? Math.round(progress.surah) : undefined,
      verseKey: typeof progress.verseKey === 'string' ? progress.verseKey : undefined,
      updatedAt: progress.updatedAt,
    }
  }

  let lastRead: CloudLastRead | undefined
  const remoteLastRead = value.lastRead
  if (
    isRecord(remoteLastRead) &&
    isFiniteNumber(remoteLastRead.page) &&
    isFiniteNumber(remoteLastRead.updatedAt) &&
    typeof remoteLastRead.deviceId === 'string' &&
    remoteLastRead.deviceId
  ) {
    const verseKey = typeof remoteLastRead.verseKey === 'string' ? remoteLastRead.verseKey : ''
    const [verseSurah, verseAyah] = verseKey.split(':').map(Number)
    const surahId = isFiniteNumber(remoteLastRead.surahId)
      ? Math.round(remoteLastRead.surahId)
      : Number.isFinite(verseSurah)
        ? verseSurah
        : 1
    const ayahNumber = isFiniteNumber(remoteLastRead.ayahNumber)
      ? Math.round(remoteLastRead.ayahNumber)
      : Number.isFinite(verseAyah)
        ? verseAyah
        : 1
    lastRead = {
      page: Math.round(remoteLastRead.page),
      surahId: surahId >= 1 && surahId <= 114 ? surahId : 1,
      surahName: typeof remoteLastRead.surahName === 'string' ? remoteLastRead.surahName : '',
      ayahNumber: ayahNumber >= 1 ? ayahNumber : 1,
      updatedAt: remoteLastRead.updatedAt,
      deviceId: remoteLastRead.deviceId,
      deviceLabel: typeof remoteLastRead.deviceLabel === 'string' ? remoteLastRead.deviceLabel : '',
    }
  }

  return {
    version: 1,
    app: 'mushafnotes',
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
    notes,
    bookmarks,
    readingProgress,
    lastRead,
    tombstones: readTombstones(value.tombstones),
  }
}

function mergeTombstones(
  local: CloudTombstones,
  remote: CloudTombstones | undefined,
): CloudTombstones {
  const merged = emptyTombstones()
  for (const source of [remote, local]) {
    if (!source) continue
    for (const [key, stamp] of Object.entries(source.notes)) {
      if (!(key in merged.notes) || stamp > merged.notes[key]) merged.notes[key] = stamp
    }
    for (const [key, stamp] of Object.entries(source.bookmarks)) {
      if (!(key in merged.bookmarks) || stamp > merged.bookmarks[key]) {
        merged.bookmarks[key] = stamp
      }
    }
  }
  return merged
}

export function mergeBackups(
  local: CloudBackup,
  remote: CloudBackup | null,
): CloudBackup {
  const tombstones = mergeTombstones(local.tombstones, remote?.tombstones)

  const notesMap = new Map<string, CloudNote>()
  for (const note of [...(remote?.notes ?? []), ...local.notes]) {
    const key = `${note.page}:${note.line}`
    const existing = notesMap.get(key)
    if (!existing || note.updatedAt >= existing.updatedAt) notesMap.set(key, note)
  }
  for (const [key, note] of Array.from(notesMap)) {
    const deletedAt = tombstones.notes[key]
    if (deletedAt !== undefined && deletedAt >= note.updatedAt) notesMap.delete(key)
  }

  const bookmarksMap = new Map<string, CloudBookmark>()
  for (const bookmark of [...(remote?.bookmarks ?? []), ...local.bookmarks]) {
    const existing = bookmarksMap.get(bookmark.uid)
    const stamp = bookmark.updatedAt ?? bookmark.createdAt
    const existingStamp = existing ? (existing.updatedAt ?? existing.createdAt) : -1
    if (!existing || stamp >= existingStamp) bookmarksMap.set(bookmark.uid, bookmark)
  }
  for (const [uid, bookmark] of Array.from(bookmarksMap)) {
    const deletedAt = tombstones.bookmarks[uid]
    const stamp = bookmark.updatedAt ?? bookmark.createdAt
    if (deletedAt !== undefined && deletedAt >= stamp) bookmarksMap.delete(uid)
  }

  let readingProgress = local.readingProgress
  if (
    remote?.readingProgress &&
    (!readingProgress || remote.readingProgress.updatedAt > readingProgress.updatedAt)
  ) {
    readingProgress = remote.readingProgress
  }

  let lastRead = local.lastRead
  if (remote?.lastRead && (!lastRead || remote.lastRead.updatedAt > lastRead.updatedAt)) {
    lastRead = remote.lastRead
  }

  return {
    version: 1,
    app: 'mushafnotes',
    updatedAt: new Date().toISOString(),
    notes: Array.from(notesMap.values()),
    bookmarks: Array.from(bookmarksMap.values()),
    readingProgress,
    lastRead,
    tombstones,
  }
}

export async function exportLocalBackup(): Promise<CloudBackup> {
  const [notes, bookmarkRows, progress, lastReadRecord, tombstoneRows] = await Promise.all([
    db.notes.toArray(),
    db.bookmarks.toArray(),
    db.readingProgress.get('last'),
    db.lastRead.get('last'),
    db.tombstones.toArray(),
  ])

  const bookmarks: CloudBookmark[] = []
  for (const row of bookmarkRows) {
    let uid = row.uid
    if (!uid) {
      uid = createUid()
      if (row.id !== undefined) {
        await db.bookmarks.update(row.id, { uid })
      }
    }
    bookmarks.push({
      uid,
      name: row.name,
      page: row.page,
      surah: row.surah,
      verseKey: row.verseKey,
      line: row.line,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt ?? row.createdAt,
    })
  }

  const tombstones = emptyTombstones()
  for (const row of tombstoneRows) {
    if (row.key.startsWith('note:')) tombstones.notes[row.key.slice(5)] = row.updatedAt
    else if (row.key.startsWith('bookmark:')) {
      tombstones.bookmarks[row.key.slice(9)] = row.updatedAt
    }
  }

  return {
    version: 1,
    app: 'mushafnotes',
    updatedAt: new Date().toISOString(),
    notes: notes.map((note) => ({
      page: note.page,
      line: note.line,
      text: note.text,
      updatedAt: note.updatedAt,
    })),
    bookmarks,
    readingProgress: progress
      ? {
          page: progress.page,
          surah: progress.surah,
          verseKey: progress.verseKey,
          updatedAt: progress.updatedAt,
        }
      : undefined,
    lastRead: lastReadRecord
      ? {
          page: lastReadRecord.page,
          surahId: lastReadRecord.surahId,
          surahName: lastReadRecord.surahName,
          ayahNumber: lastReadRecord.ayahNumber,
          updatedAt: lastReadRecord.updatedAt,
          deviceId: lastReadRecord.deviceId,
          deviceLabel: lastReadRecord.deviceLabel,
        }
      : undefined,
    tombstones,
  }
}

function bookmarkFromCloud(bookmark: CloudBookmark, existing?: BookmarkRecord): BookmarkRecord {
  return {
    id: existing?.id,
    uid: bookmark.uid,
    name: bookmark.name,
    page: bookmark.page,
    surah: bookmark.surah,
    verseKey: bookmark.verseKey,
    line: bookmark.line,
    createdAt: bookmark.createdAt,
    updatedAt: bookmark.updatedAt,
  }
}

export async function applyMergedBackup(backup: CloudBackup): Promise<void> {
  const existingNotes = await db.notes.toArray()
  const existingNoteMap = new Map(
    existingNotes.map((note) => [`${note.page}:${note.line}`, note]),
  )
  const mergedNoteKeys = new Set<string>()
  const notesToPut: NoteRecord[] = backup.notes.map((note) => {
    const key = `${note.page}:${note.line}`
    mergedNoteKeys.add(key)
    return {
      id: existingNoteMap.get(key)?.id,
      page: note.page,
      line: note.line,
      text: note.text,
      updatedAt: note.updatedAt,
    }
  })
  const notesToDelete = existingNotes
    .filter((note) => !mergedNoteKeys.has(`${note.page}:${note.line}`))
    .map((note) => note.id)
    .filter((id): id is number => id !== undefined)

  const existingBookmarks = await db.bookmarks.toArray()
  const bookmarkMap = new Map<string, BookmarkRecord>()
  for (const bookmark of existingBookmarks) {
    const uid = bookmark.uid ?? createUid()
    bookmarkMap.set(uid, { ...bookmark, uid })
  }
  const mergedBookmarkUids = new Set<string>()
  const bookmarksToPut: BookmarkRecord[] = backup.bookmarks.map((bookmark) => {
    mergedBookmarkUids.add(bookmark.uid)
    return bookmarkFromCloud(bookmark, bookmarkMap.get(bookmark.uid))
  })
  const bookmarksToDelete = existingBookmarks
    .filter((bookmark) => !bookmark.uid || !mergedBookmarkUids.has(bookmark.uid))
    .map((bookmark) => bookmark.id)
    .filter((id): id is number => id !== undefined)

  const tombstoneRows = [
    ...Object.entries(backup.tombstones.notes).map(([key, updatedAt]) => ({
      key: noteTombstoneKey(...(key.split(':').map(Number) as [number, number])),
      updatedAt,
    })),
    ...Object.entries(backup.tombstones.bookmarks).map(([uid, updatedAt]) => ({
      key: bookmarkTombstoneKey(uid),
      updatedAt,
    })),
  ]

  await db.transaction('rw', [db.notes, db.bookmarks, db.tombstones], async () => {
    if (notesToDelete.length > 0) await db.notes.bulkDelete(notesToDelete)
    if (notesToPut.length > 0) await db.notes.bulkPut(notesToPut)
    if (bookmarksToDelete.length > 0) await db.bookmarks.bulkDelete(bookmarksToDelete)
    if (bookmarksToPut.length > 0) await db.bookmarks.bulkPut(bookmarksToPut)
    await db.tombstones.clear()
    if (tombstoneRows.length > 0) await db.tombstones.bulkPut(tombstoneRows)
  })
}
