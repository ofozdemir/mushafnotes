import { BookOpen, FileText, Layers, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { JuzMeta, QuranMeta, SurahMeta } from '../lib/quran'
import { juzForPage, surahAtPage } from '../lib/quran'

type CatalogTab = 'surahs' | 'juzs' | 'pages'

interface CatalogSidebarProps {
  meta: QuranMeta
  currentPage: number
  currentSurah?: number
  onSelectSurah: (surah: SurahMeta) => void
  onSelectJuz: (juz: JuzMeta) => void
  onSelectPage: (page: number) => void
  onClose: () => void
}

const tabs: Array<{ id: CatalogTab; label: string; icon: typeof BookOpen }> = [
  { id: 'surahs', label: 'Sureler', icon: BookOpen },
  { id: 'juzs', label: 'Cüzler', icon: Layers },
  { id: 'pages', label: 'Sayfalar', icon: FileText },
]

function normalize(text: string) {
  return text.toLocaleLowerCase('tr-TR').trim()
}

export function CatalogSidebar({
  meta,
  currentPage,
  currentSurah,
  onSelectSurah,
  onSelectJuz,
  onSelectPage,
  onClose,
}: CatalogSidebarProps) {
  const [tab, setTab] = useState<CatalogTab>('surahs')
  const [query, setQuery] = useState('')
  const currentJuz = juzForPage(meta, currentPage).number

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

  return (
    <div className="flex h-full min-h-0 flex-col bg-cream/95">
      <div className="flex items-center justify-between gap-2 border-b border-gold-400/25 px-4 py-3">
        <div>
          <p className="font-display text-lg font-semibold text-ink-950">Kur'an Kataloğu</p>
          <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-ink-500">
            114 sure · 30 cüz · 604 sayfa
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-deep/10 bg-parchment-50 text-ink-700 transition hover:border-gold-400 hover:text-emerald-deep"
          aria-label="Kataloğu kapat"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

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
                }}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-emerald-deep text-cream shadow-sm'
                    : 'text-ink-700 hover:bg-emerald-soft/60 hover:text-emerald-deep'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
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
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              tab === 'surahs'
                ? 'Sure adı veya numarası ara…'
                : tab === 'juzs'
                  ? 'Cüz numarası veya ayet ara…'
                  : 'Sayfa numarası ara…'
            }
            className="w-full bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-500/70"
          />
        </label>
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
      </div>
    </div>
  )
}
