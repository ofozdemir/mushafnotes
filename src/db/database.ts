import Dexie, { type Table } from 'dexie'

export interface NoteRecord {
  id?: number
  page: number
  line: number
  text: string
  updatedAt: number
}

export interface BookmarkRecord {
  id?: number
  name: string
  page: number
  surah?: number
  verseKey?: string
  line?: number
  createdAt: number
}

export interface NewBookmark {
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

export interface SettingRecord {
  key: string
  value: unknown
}

class MushafNotesDatabase extends Dexie {
  notes!: Table<NoteRecord, number>
  bookmarks!: Table<BookmarkRecord, number>
  readingProgress!: Table<ReadingProgressRecord, string>
  settings!: Table<SettingRecord, string>

  constructor() {
    super('mushafnotes')
    this.version(1).stores({
      notes: '++id, &[page+line], page, updatedAt',
      bookmarks: '++id, page, createdAt',
      readingProgress: 'key, page, updatedAt',
      settings: 'key',
    })
  }
}

export const db = new MushafNotesDatabase()

export async function saveProgress(page: number, surah?: number, verseKey?: string) {
  try {
    await db.readingProgress.put({
      key: 'last',
      page,
      surah,
      verseKey,
      updatedAt: Date.now(),
    })
  } catch {
    // IndexedDB kullanılamıyorsa okuma deneyimi kesilmez.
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
    if (!text.trim()) {
      if (existing?.id !== undefined) await db.notes.delete(existing.id)
      return
    }
    const updatedAt = Date.now()
    if (existing?.id !== undefined) {
      await db.notes.update(existing.id, { text, updatedAt })
    } else {
      await db.notes.add({ page, line, text, updatedAt })
    }
  } catch {
    // Kayıt başarısız olsa da yazma deneyimi kesilmez.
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
    const record: BookmarkRecord = { ...input, createdAt: Date.now() }
    const id = await db.bookmarks.add(record)
    return { ...record, id }
  } catch {
    return undefined
  }
}

export async function deleteBookmark(id: number) {
  try {
    await db.bookmarks.delete(id)
  } catch {
    // Silme hatası kullanıcı deneyimini kesmez.
  }
}
