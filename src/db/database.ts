import Dexie, { type Table } from 'dexie'
import { notifyLocalChange } from '../cloud/syncBus'
import { getDeviceIdentity, type LastRead } from '../lib/lastRead'

export interface NoteRecord {
  id?: number
  page: number
  line: number
  text: string
  updatedAt: number
}

export interface BookmarkRecord {
  id?: number
  uid?: string
  name: string
  page: number
  surah?: number
  verseKey?: string
  line?: number
  createdAt: number
  updatedAt?: number
}

export interface NewBookmark {
  uid?: string
  name: string
  page: number
  surah?: number
  verseKey?: string
  line?: number
}

export interface ReadingProgressRecord {
  key: string
  page: number
  surah?: number
  verseKey?: string
  updatedAt: number
}

export interface LastReadRecord extends LastRead {
  key: string
}

export interface SettingRecord {
  key: string
  value: unknown
}

export interface TombstoneRecord {
  key: string
  updatedAt: number
}

export interface WordEntry {
  position: number
  arabic: string
  transliteration: string
  translation: string
  root?: string
}

export interface VerseWordsRecord {
  key: string
  words: WordEntry[]
  rootsLoaded: boolean
  updatedAt: number
}

export interface TafsirPassage {
  fromAyah: number
  toAyah: number
  text: string
}

export interface TafsirRecord {
  key: string
  surah: number
  tafsirId: string
  passages: TafsirPassage[]
  updatedAt: number
}

export interface AudioClipRecord {
  key: string
  blob: Blob
  updatedAt: number
}

export type PrayerTimeKey = 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi'

export interface PrayerDayRecord {
  date: string
  times: Record<PrayerTimeKey, string>
  hijri: {
    day: number
    month: number
    year: number
  }
}

export interface PrayerCalendarRecord {
  key: string
  latitude: number
  longitude: number
  year: number
  month: number
  timezone: string
  days: PrayerDayRecord[]
  updatedAt: number
}

export function createUid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export const noteTombstoneKey = (page: number, line: number) => `note:${page}:${line}`
export const bookmarkTombstoneKey = (uid: string) => `bookmark:${uid}`

class MushafNotesDatabase extends Dexie {
  notes!: Table<NoteRecord, number>
  bookmarks!: Table<BookmarkRecord, number>
  readingProgress!: Table<ReadingProgressRecord, string>
  lastRead!: Table<LastReadRecord, string>
  settings!: Table<SettingRecord, string>
  tombstones!: Table<TombstoneRecord, string>
  verseWords!: Table<VerseWordsRecord, string>
  tafsirs!: Table<TafsirRecord, string>
  audioClips!: Table<AudioClipRecord, string>
  prayerTimes!: Table<PrayerCalendarRecord, string>

  constructor() {
    super('mushafnotes')
    this.version(1).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      settings: 'key',
    })
    this.version(2).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      settings: 'key',
      tombstones: '&key',
    })
    this.version(3).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      settings: 'key',
      tombstones: '&key',
      verseWords: '&key, updatedAt',
      tafsirs: '&key, updatedAt',
      audioClips: '&key, updatedAt',
    })
    this.version(4).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      lastRead: 'key, updatedAt',
      settings: 'key',
      tombstones: '&key',
      verseWords: '&key, updatedAt',
      tafsirs: '&key, updatedAt',
      audioClips: '&key, updatedAt',
    })
    this.version(5).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      lastRead: 'key, updatedAt',
      settings: 'key',
      tombstones: '&key',
      verseWords: '&key, updatedAt',
      tafsirs: '&key, updatedAt',
      audioClips: '&key, updatedAt',
      prayerTimes: '&key, updatedAt',
    })
  }
}

export const db = new MushafNotesDatabase()

export interface SaveLastReadInput {
  page: number
  surahId: number
  surahName: string
  ayahNumber: number
  updatedAt?: number
}

export async function saveLastRead(input: SaveLastReadInput): Promise<LastRead | undefined> {
  const identity = getDeviceIdentity()
  const updatedAt = input.updatedAt ?? Date.now()
  const lastRead: LastRead = {
    page: Math.min(604, Math.max(1, Math.round(input.page))),
    surahId: Math.min(114, Math.max(1, Math.round(input.surahId))),
    surahName: input.surahName,
    ayahNumber: Math.max(1, Math.round(input.ayahNumber)),
    updatedAt,
    deviceId: identity.deviceId,
    deviceLabel: identity.deviceLabel,
  }
  try {
    await db.lastRead.put({ key: 'last', ...lastRead })
    await db.readingProgress.put({
      key: 'last',
      page: lastRead.page,
      surah: lastRead.surahId,
      verseKey: `${lastRead.surahId}:${lastRead.ayahNumber}`,
      updatedAt,
    })
    notifyLocalChange()
  } catch {
    // IndexedDB kullanılamıyorsa okuma deneyimi kesilmez.
  }
  return lastRead
}

export async function getLocalLastRead(): Promise<LastRead | undefined> {
  try {
    const record = await db.lastRead.get('last')
    if (!record) return undefined
    const { key: _key, ...lastRead } = record
    return lastRead
  } catch {
    return undefined
  }
}

export async function getLastProgress() {
  try {
    return await db.readingProgress.get('last')
  } catch {
    return undefined
  }
}

export async function getNotesForPage(page: number): Promise<NoteRecord[]> {
  try {
    return await db.notes.where('page').equals(page).sortBy('line')
  } catch {
    return []
  }
}

export async function saveNote(page: number, line: number, text: string) {
  try {
    const existing = await db.notes.where('[page+line]').equals([page, line]).first()
    const tombstoneKey = noteTombstoneKey(page, line)
    if (!text.trim()) {
      if (existing?.id !== undefined) {
        await db.notes.delete(existing.id)
        await db.tombstones.put({ key: tombstoneKey, updatedAt: Date.now() })
        notifyLocalChange()
      }
      return
    }
    const updatedAt = Date.now()
    if (existing?.id !== undefined) {
      await db.notes.update(existing.id, { text, updatedAt })
    } else {
      await db.notes.add({ page, line, text, updatedAt })
    }
    await db.tombstones.delete(tombstoneKey)
    notifyLocalChange()
  } catch {
    // Kayıt başarısız olsa da yazma deneyimi kesilmez.
  }
}

export async function replacePageNotes(page: number, notes: Record<number, string>) {
  try {
    const existing = await db.notes.where('page').equals(page).toArray()
    const existingByLine = new Map(existing.map((record) => [record.line, record]))
    const nextLines = new Set<number>()
    const updatedAt = Date.now()

    for (const [lineKey, text] of Object.entries(notes)) {
      if (text.trim()) nextLines.add(Number(lineKey))
    }

    await db.transaction('rw', db.notes, db.tombstones, async () => {
      for (const line of nextLines) {
        const text = notes[line]
        const record = existingByLine.get(line)
        if (record?.id !== undefined) {
          await db.notes.update(record.id, { text, updatedAt })
        } else {
          await db.notes.add({ page, line, text, updatedAt })
        }
        await db.tombstones.delete(noteTombstoneKey(page, line))
      }
      for (const record of existing) {
        if (nextLines.has(record.line)) continue
        if (record.id !== undefined) await db.notes.delete(record.id)
        await db.tombstones.put({
          key: noteTombstoneKey(page, record.line),
          updatedAt,
        })
      }
    })
    notifyLocalChange()
  } catch {
    // Toplu kayıt başarısız olsa da yazma deneyimi kesilmez.
  }
}

export async function listBookmarks(): Promise<BookmarkRecord[]> {
  try {
    const items = await db.bookmarks.toArray()
    return items.sort((a, b) => b.createdAt - a.createdAt)
  } catch {
    return []
  }
}

export async function addBookmark(input: NewBookmark): Promise<BookmarkRecord | undefined> {
  try {
    const record: BookmarkRecord = { ...input, uid: input.uid ?? createUid(), createdAt: Date.now() }
    const id = await db.bookmarks.add(record)
    notifyLocalChange()
    return { ...record, id }
  } catch {
    return undefined
  }
}

export async function updateBookmark(id: number, name: string) {
  try {
    const existing = await db.bookmarks.get(id)
    if (!existing) return undefined
    const updatedAt = Date.now()
    await db.bookmarks.update(id, { name, updatedAt })
    notifyLocalChange()
    return { ...existing, name, updatedAt }
  } catch {
    return undefined
  }
}

export async function deleteBookmark(id: number) {
  try {
    const existing = await db.bookmarks.get(id)
    await db.bookmarks.delete(id)
    if (existing?.uid) {
      await db.tombstones.put({
        key: bookmarkTombstoneKey(existing.uid),
        updatedAt: Date.now(),
      })
    }
    notifyLocalChange()
  } catch {
    // Silme hatası kullanıcı deneyimini kesmez.
  }
}

export async function listTombstones(): Promise<TombstoneRecord[]> {
  try {
    return await db.tombstones.toArray()
  } catch {
    return []
  }
}
