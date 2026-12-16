import {
  BookOpen,
  Bookmark,
  Check,
  Compass,
  FileText,
  Layers,
  MoonStar,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { BookmarkRecord } from '../db/database'
import type { JuzMeta, QuranMeta, SurahMeta } from '../lib/quran'
import { juzForPage, surahAtPage } from '../lib/quran'
import { normalizeTurkishSearch } from '../lib/search'

type CatalogTab = 'surahs' | 'juzs' | 'pages' | 'bookmarks'

interface CatalogSidebarProps {
  meta: QuranMeta
  currentPage: number
  currentSurah?: number
  bookmarks: BookmarkRecord[]
  onSelectSurah: (surah: SurahMeta) => void
  onSelectJuz: (juz: JuzMeta) => void
  onSelectPage: (page: number) => void
  onOpenBookmark: (bookmark: BookmarkRecord) => void
  onRenameBookmark: (id: number, name: string) => void
  onDeleteBookmark: (id: number) => void
  onOpenQibla: () => void
  onOpenPrayerTimes: () => void
}

const tabs: Array<{ id: CatalogTab; label: string; icon: typeof BookOpen }> = [
  { id: 'surahs', label: 'Sureler', icon: BookOpen },
  { id: 'juzs', label: 'Cüzler', icon: Layers },
  { id: 'pages', label: 'Sayfalar', icon: FileText },
  { id: 'bookmarks', label: 'Yer İmi', icon: Bookmark },
]

const normalize = normalizeTurkishSearch

export function CatalogSidebar({
  meta,
  currentPage,
  currentSurah,
  bookmarks,
  onSelectSurah,
  onSelectJuz,
  onSelectPage,
  onOpenBookmark,
  onRenameBookmark,
  onDeleteBookmark,
  onOpenQibla,
  onOpenPrayerTimes,
}: CatalogSidebarProps) {
  const [tab, setTab] = useState<CatalogTab>('surahs')
  const [query, setQuery] = useState('')
  const [confirmingBookmarkId, setConfirmingBookmarkId] = useState<number | null>(null)
  const [editingBookmarkId, setEditingBookmarkId] = useState<number | null>(null)
  const [editBookmarkName, setEditBookmarkName] = useState('')
  const editInputRef = useRef<HTMLInputElement | null>(null)
  const currentJuz = juzForPage(meta, currentPage).number

  useEffect(() => {
    if (editingBookmarkId === null) return
    const input = editInputRef.current
    if (!input) return
    input.focus()
    input.select()
  }, [editingBookmarkId])

  const startEditingBookmark = (bookmark: BookmarkRecord) => {
    if (bookmark.id === undefined) return
    setConfirmingBookmarkId(null)
    setEditingBookmarkId(bookmark.id)
    setEditBookmarkName(bookmark.name)
  }

  const cancelEditingBookmark = () => {
    setEditingBookmarkId(null)
    setEditBookmarkName('')
  }

  const commitEditingBookmark = (bookmark: BookmarkRecord) => {
    if (bookmark.id === undefined) return
    const nextName = editBookmarkName.trim()
    if (nextName && nextName !== bookmark.name) onRenameBookmark(bookmark.id, nextName)
    cancelEditingBookmark()
  }

  const normalizedQuery = normalize(query)

  const filteredSurahs = useMemo(() => {
    if (!normalizedQuery) return meta.surahs
    return meta.surahs.filter((surah) => {
      const haystack = normalize(
        `${surah.number} ${surah.name} ${surah.arabicName} ${surah.revelationPlace}`,
      )
      return haystack.includes(normalizedQuery)
    })
  }, [meta.surahs, normalizedQuery])

  const filteredJuzs = useMemo(() => {
    if (!normalizedQuery) return meta.juzs
    return meta.juzs.filter((juz) =>
      normalize(`${juz.number}. cüz ${juz.firstVerse} ${juz.lastVerse} ${juz.firstPage}`).includes(
        normalizedQuery,
      ),
    )
  }, [meta.juzs, normalizedQuery])

  const filteredPages = useMemo(() => {
    const pages = Array.from({ length: meta.pageCount }, (_, index) => index + 1)
    if (!normalizedQuery) return pages
    const numeric = Number(normalizedQuery.replace(',', '.'))
    if (Number.isFinite(numeric) && normalizedQuery.includes('.')) {
      const juzPages = meta.juzs.find((juz) => juz.number === Math.trunc(numeric))
      if (juzPages) {
        return pages.filter((page) => page >= juzPages.firstPage && page <= juzPages.lastPage)
      }
    }
    return pages.filter((page) => String(page).includes(normalizedQuery))
  }, [meta, normalizedQuery])

  const filteredBookmarks = useMemo(() => {
    if (!normalizedQuery) return bookmarks
    return bookmarks.filter((bookmark) =>
      normalize(
        `${bookmark.name} ${bookmark.page} ${bookmark.verseKey ?? ''} ${(bookmark.line ?? 0) + 1}`,
      ).includes(normalizedQuery),
    )
  }, [bookmarks, normalizedQuery])

  return (
    <div className="flex h-full min-h-0 flex-col bg-cream/95">
      <div className="border-b border-gold-400/20 px-4 pb-3 pt-3">
        <div className="flex rounded-full border border-gold-400/30 bg-parchment-50 p-1" role="tablist" aria-label="Katalog bölümleri">
          {tabs.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(item.id)
                  setQuery('')
                  setConfirmingBookmarkId(null)
                  cancelEditingBookmark()
                }}
                className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-1.5 text-[0.68rem] font-bold transition ${
                  active
                    ? 'bg-emerald-deep text-cream shadow-sm'
                    : 'text-ink-700 hover:bg-emerald-soft/60 hover:text-emerald-deep'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            )
          })}
        </div>

        <label className="mt-3 flex items-center gap-2 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2 focus-within:border-gold-500">
          <Search className="h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
          <span className="sr-only">Katalogda ara</span>
          <input
            type="search"
            name="fihrist-filter-q"
            autoComplete="new-password"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-autocomplete="none"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              tab === 'surahs'
                ? 'Sure adı veya numarası ara…'
                : tab === 'juzs'
                  ? 'Cüz numarası veya ayet ara…'
                  : tab === 'pages'
                    ? 'Sayfa numarası ara…'
                    : 'Yer imi adı veya sayfa ara…'
            }
            className="w-full bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-500/70"
          />
        </label>

        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onOpenPrayerTimes}
            title="Namaz Vakitleri"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-parchment-50 px-2 py-2 text-[0.68rem] font-bold text-ink-900 transition hover:border-gold-400 hover:text-emerald-deep"
          >
            <MoonStar className="h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden="true" />
            Namaz Vakitleri
          </button>
          <button
            type="button"
            onClick={onOpenQibla}
            title="Kıble Pusulası · Kâbe yönü"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-parchment-50 px-2 py-2 text-[0.68rem] font-bold text-ink-900 transition hover:border-gold-400 hover:text-emerald-deep"
          >
            <Compass className="h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden="true" />
            Kıble Pusulası
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3" role="tabpanel">
        {tab === 'surahs' && (
          <ul className="space-y-1">
            {filteredSurahs.map((surah) => {
              const active = currentSurah === surah.number
              return (
                <li key={surah.number}>
                  <button
                    type="button"
                    onClick={() => onSelectSurah(surah)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
                      active ? 'bg-emerald-soft/80 text-emerald-deep' : 'hover:bg-parchment-100/80'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[0.68rem] font-extrabold ${
                        active
                          ? 'border-emerald-deep/30 bg-emerald-deep text-cream'
                          : 'border-gold-400/45 bg-parchment-50 text-gold-600'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-bold text-ink-950">{surah.name}</span>
                        <span lang="ar" dir="rtl" className="font-arabic shrink-0 text-base text-emerald-deep">
                          {surah.arabicName}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[0.68rem] font-medium text-ink-500">
                        {surah.versesCount} ayet · {surah.pageStart}. sayfa · {surah.revelationPlace}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
            {filteredSurahs.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-ink-500">Eşleşen sure bulunamadı.</p>
            )}
          </ul>
        )}

        {tab === 'juzs' && (
          <ul className="space-y-1">
            {filteredJuzs.map((juz) => {
              const active = currentJuz === juz.number
              return (
                <li key={juz.number}>
                  <button
                    type="button"
                    onClick={() => onSelectJuz(juz)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
                      active ? 'bg-emerald-soft/80 text-emerald-deep' : 'hover:bg-parchment-100/80'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[0.7rem] font-extrabold ${
                        active
                          ? 'border-emerald-deep/30 bg-emerald-deep text-cream'
                          : 'border-gold-400/45 bg-parchment-50 text-gold-600'
                      }`}
                    >
                      {juz.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-ink-950">{juz.number}. Cüz</span>
                      <span className="mt-0.5 block text-[0.68rem] font-medium text-ink-500">
                        {juz.firstVerse} – {juz.lastVerse} · {juz.firstPage}–{juz.lastPage}. sayfa
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
            {filteredJuzs.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-ink-500">Eşleşen cüz bulunamadı.</p>
            )}
          </ul>
        )}

        {tab === 'pages' && (
          <>
            {normalizedQuery && filteredPages.length === 1 && (
              <button
                type="button"
                onClick={() => onSelectPage(filteredPages[0])}
                className="mb-2 w-full rounded-xl bg-emerald-deep px-3 py-2 text-sm font-bold text-cream transition hover:bg-emerald-mid"
              >
                {filteredPages[0]}. sayfaya git
              </button>
            )}
            <ul className="grid grid-cols-2 gap-1.5">
              {filteredPages.map((page) => {
                const surah = surahAtPage(meta, page)
                const active = currentPage === page
                return (
                  <li key={page}>
                    <button
                      type="button"
                      onClick={() => onSelectPage(page)}
                      className={`w-full rounded-xl border px-2.5 py-2 text-left transition ${
                        active
                          ? 'border-emerald-deep/30 bg-emerald-soft text-emerald-deep'
                          : 'border-gold-400/20 bg-parchment-50/70 hover:border-gold-400/60 hover:bg-cream'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">{page}. Sayfa</span>
                      <span className="mt-0.5 block truncate text-[0.66rem] font-medium text-ink-500">
                        {surah ? surah.name : ''} · {juzForPage(meta, page).number}. Cüz
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {filteredPages.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-ink-500">Eşleşen sayfa bulunamadı.</p>
            )}
          </>
        )}

        {tab === 'bookmarks' && (
          <>
            {filteredBookmarks.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bookmark className="mx-auto h-7 w-7 text-gold-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink-700">
                  {bookmarks.length === 0 ? 'Henüz yer imi yok.' : 'Eşleşen yer imi bulunamadı.'}
                </p>
                {bookmarks.length === 0 && (
                  <p className="mt-1 text-xs leading-5 text-ink-500">
                    Ayetlerdeki işlem panelinden veya defter satır numaralarından yer imi
                    ekleyebilirsiniz.
                  </p>
                )}
              </div>
            ) : (
              <ul className="space-y-1.5">
                {filteredBookmarks.map((bookmark) => {
                  const surah =
                    bookmark.verseKey ? undefined : surahAtPage(meta, bookmark.page)
                  return (
                    <li key={bookmark.id}>
                      <div
                        className={`group rounded-xl border px-2.5 py-2 transition ${
                          currentPage === bookmark.page
                            ? 'border-emerald-deep/25 bg-emerald-soft/60'
                            : 'border-gold-400/20 bg-parchment-50/70 hover:border-gold-400/55 hover:bg-cream'
                        }`}
                      >
                        {bookmark.id !== undefined && confirmingBookmarkId === bookmark.id ? (
                          <div>
                            <p className="truncate text-xs font-bold text-ink-950">
                              {bookmark.name}
                            </p>
                            <p className="mt-1 text-[0.7rem] font-medium leading-5 text-ink-700">
                              Bu yer imini silmek istediğinize emin misiniz?
                            </p>
                            <div className="mt-2 flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmingBookmarkId(null)}
                                className="rounded-lg border border-gold-400/35 bg-parchment-50 px-2.5 py-1 text-[0.68rem] font-bold text-ink-700 transition hover:border-gold-500 hover:text-emerald-deep"
                              >
                                Vazgeç
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBookmark(bookmark.id!)
                                  setConfirmingBookmarkId(null)
                                }}
                                className="rounded-lg bg-[#ad4d3d] px-2.5 py-1 text-[0.68rem] font-bold text-cream transition hover:bg-[#933c2f]"
                              >
                                Sil
                              </button>
                            </div>
                          </div>
                        ) : bookmark.id !== undefined && editingBookmarkId === bookmark.id ? (
                          <div className="flex items-start gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1">
                                <Bookmark
                                  className="h-3.5 w-3.5 shrink-0 text-gold-500"
                                  aria-hidden="true"
                                />
                                <input
                                  ref={editInputRef}
                                  type="text"
                                  value={editBookmarkName}
                                  onChange={(event) => setEditBookmarkName(event.target.value)}
                                  onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                      event.preventDefault()
                                      commitEditingBookmark(bookmark)
                                    } else if (event.key === 'Escape') {
                                      event.preventDefault()
                                      cancelEditingBookmark()
                                    }
                                  }}
                                  maxLength={80}
                                  placeholder="Yer imi adı"
                                  aria-label="Yer imi adını düzenle"
                                  className="min-w-0 flex-1 rounded-lg border border-gold-400/45 bg-parchment-50 px-2 py-0.5 text-sm font-bold text-ink-950 outline-none transition focus:border-gold-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => commitEditingBookmark(bookmark)}
                                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-deep transition hover:bg-emerald-soft/70"
                                  aria-label={`${bookmark.name} yer imi adını kaydet`}
                                  title="Kaydet"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditingBookmark}
                                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-500 transition hover:bg-parchment-100 hover:text-ink-700"
                                  aria-label="Yeniden adlandırmayı iptal et"
                                  title="İptal"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <span className="mt-0.5 block truncate pl-5 text-[0.66rem] font-medium text-ink-500">
                                {bookmark.page}. sayfa
                                {surah ? ` · ${surah.name}` : ''}
                                {bookmark.verseKey ? ` · Ayet ${bookmark.verseKey}` : ''}
                                {bookmark.line !== undefined ? ` · Satır ${bookmark.line + 1}` : ''}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenBookmark(bookmark)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <span className="flex items-center gap-1.5">
                                <Bookmark
                                  className="h-3.5 w-3.5 shrink-0 text-gold-500"
                                  aria-hidden="true"
                                />
                                <span className="truncate text-sm font-bold text-ink-950">
                                  {bookmark.name}
                                </span>
                              </span>
                              <span className="mt-0.5 block truncate text-[0.66rem] font-medium text-ink-500">
                                {bookmark.page}. sayfa
                                {surah ? ` · ${surah.name}` : ''}
                                {bookmark.verseKey ? ` · Ayet ${bookmark.verseKey}` : ''}
                                {bookmark.line !== undefined ? ` · Satır ${bookmark.line + 1}` : ''}
                              </span>
                            </button>
                            {bookmark.id !== undefined && (
                              <div className="mt-0.5 flex shrink-0 items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => startEditingBookmark(bookmark)}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-500 opacity-70 transition hover:bg-emerald-soft/60 hover:text-emerald-deep focus-visible:opacity-100"
                                  aria-label={`${bookmark.name} yer imini yeniden adlandır`}
                                  title="Yer imini düzenle"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingBookmarkId(bookmark.id!)}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-500 opacity-70 transition hover:bg-[#fdf3ef] hover:text-[#b85644] focus-visible:opacity-100"
                                  aria-label={`${bookmark.name} yer imini sil`}
                                  title="Yer imini sil"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}
