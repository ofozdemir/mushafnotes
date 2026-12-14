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
  verseKey?: string
  line?: number
  createdAt: number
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
