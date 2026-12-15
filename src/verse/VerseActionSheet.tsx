import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  Copy,
  LoaderCircle,
  RefreshCw,
  ScrollText,
  WifiOff,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { WordEntry } from '../db/database'
import type { Verse } from '../lib/quran'
import { copyToClipboard } from '../lib/clipboard'
import { loadVerseTafsir, type VerseTafsirResult } from '../knowledge/tafsir'
import { loadVerseWords, type VerseWordsResult } from '../knowledge/verseWords'

interface VerseActionSheetProps {
  verse: Verse
  surahName: string
  bookmarked?: boolean
  onBookmark: () => void
  onClose: () => void
  onCopied: () => void
}

type SheetView = 'actions' | 'words' | 'tafsir'

type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; message: string }

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback

function WordList({ words }: { words: WordEntry[] }) {
  return (
    <ol className="space-y-2" aria-label="Ayet kelimeleri">
      {words.map((word) => (
        <li
          key={word.position}
          className="rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2.5"
        >
          <div className="flex items-start justify-between gap-3">
            <span lang="ar" dir="rtl" className="font-arabic text-[1.5rem] leading-none text-ink-950">
              {word.arabic}
            </span>
            <span className="mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-cream px-1.5 text-[0.6rem] font-extrabold text-gold-600">
              {word.position}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {word.transliteration && (
              <span className="rounded-md bg-emerald-soft/70 px-1.5 py-0.5 text-[0.7rem] font-bold text-emerald-deep">
                {word.transliteration}
              </span>
            )}
            <span className="rounded-md bg-gold-200/55 px-1.5 py-0.5 text-[0.66rem] font-bold text-ink-700">
              Kök:{' '}
              {word.root ? (
                <span lang="ar" dir="rtl" className="font-arabic text-[0.86rem] align-middle">
                  {word.root}
                </span>
              ) : (
                '—'
              )}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-semibold leading-6 text-ink-900">
            {word.translation || '—'}
          </p>
        </li>
      ))}
    </ol>
  )
}

function TafsirBody({ result }: { result: VerseTafsirResult }) {
  return (
    <div>
      <article
        dir="auto"
        className="space-y-2.5 text-[0.9rem] leading-7 text-ink-900"
      >
        {result.text.split('\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </article>
      <p className="mt-4 rounded-xl border border-gold-400/30 bg-parchment-50 px-3 py-2 text-[0.62rem] font-semibold leading-4 text-ink-500">
        Kaynak: {result.sourceName} · Iqra API
        {result.range ? ` · ${result.range}` : ''}
        {result.cached ? ' · önbellekten' : ''}
      </p>
    </div>
  )
}

export function VerseActionSheet({
  verse,
  surahName,
  bookmarked = false,
  onBookmark,
  onClose,
  onCopied,
}: VerseActionSheetProps) {
  const [view, setView] = useState<SheetView>('actions')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [wordsState, setWordsState] = useState<LoadState<VerseWordsResult>>({ status: 'idle' })
  const [tafsirState, setTafsirState] = useState<LoadState<VerseTafsirResult>>({ status: 'idle' })
  const aliveRef = useRef(true)
  const requestRef = useRef(0)
  const copyTimerRef = useRef<number | undefined>(undefined)
  const openedAtRef = useRef(0)

  useEffect(() => {
    openedAtRef.current = Date.now()
  }, [])

  useEffect(() => {
    aliveRef.current = true
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      aliveRef.current = false
      requestRef.current += 1
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const loadWords = useCallback(() => {
    const request = ++requestRef.current
    setWordsState({ status: 'loading' })
    loadVerseWords(verse.k)
      .then((data) => {
        if (!aliveRef.current || requestRef.current !== request) return
        setWordsState({ status: 'ready', data })
      })
      .catch((error: unknown) => {
        if (!aliveRef.current || requestRef.current !== request) return
        setWordsState({
          status: 'error',
          message: errorMessage(error, 'Kelime sözlüğü yüklenemedi.'),
        })
      })
  }, [verse.k])

  const loadTafsir = useCallback(() => {
    const request = ++requestRef.current
    setTafsirState({ status: 'loading' })
    loadVerseTafsir(verse.k)
      .then((data) => {
        if (!aliveRef.current || requestRef.current !== request) return
        setTafsirState({ status: 'ready', data })
      })
      .catch((error: unknown) => {
        if (!aliveRef.current || requestRef.current !== request) return
        setTafsirState({
          status: 'error',
          message: errorMessage(error, 'Tefsir yüklenemedi.'),
        })
      })
  }, [verse.k])

  const openWords = () => {
    setView('words')
    loadWords()
  }

  const openTafsir = () => {
    setView('tafsir')
    loadTafsir()
  }

  const handleCopy = async () => {
    const text = `${surahName}, ${verse.k}\n\n${verse.ar}\n\n${verse.tr}`
    const ok = await copyToClipboard(text)
    if (!aliveRef.current) return
    if (ok) {
      setCopied(true)
      setCopyError(false)
      onCopied()
    } else {
      setCopyError(true)
      setCopied(false)
    }
    if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => {
      if (aliveRef.current) {
        setCopied(false)
        setCopyError(false)
      }
    }, 2000)
  }

  const title =
    view === 'actions'
      ? `${surahName} · ${verse.k}`
      : view === 'words'
        ? 'Kelime Sözlüğü'
        : 'Tefsir'
  const subtitle =
    view === 'actions'
      ? 'Ayet işlemleri'
      : `${surahName} · ${verse.k}`

  return (
    <div className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
        aria-label="Ayet panelini kapat"
        onClick={() => {
          // Uzun basmayla açılan panelde parmak kalkarken oluşan tıklamayı yut.
          if (Date.now() - openedAtRef.current < 550) return
          onClose()
        }}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="verse-sheet-title"
        data-verse-sheet={verse.k}
        className="verse-sheet-enter relative flex max-h-[86dvh] w-full max-w-[33rem] flex-col overflow-hidden rounded-t-3xl border border-gold-400/45 bg-cream shadow-2xl sm:max-h-[78dvh] sm:rounded-3xl"
      >
        <span
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-gold-400/45 sm:hidden"
          aria-hidden="true"
        />
        <div className="flex items-center gap-2 border-b border-gold-400/25 bg-gradient-to-l from-emerald-soft/50 to-transparent px-4 py-3">
          {view !== 'actions' && (
            <button
              type="button"
              onClick={() => setView('actions')}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
              aria-label="Ayet işlemlerine dön"
              title="Geri"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h2 id="verse-sheet-title" className="truncate font-display text-base font-semibold text-ink-950">
              {title}
            </h2>
            <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-deep/12 bg-cream/80 text-ink-500 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Ayet panelini kapat"
            title="Kapat (Esc)"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5">
          {view === 'actions' && (
            <>
              <div className="rounded-2xl border border-gold-400/30 bg-parchment-50 px-3.5 py-3">
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic line-clamp-3 text-right text-[1.3rem] leading-[1.9] text-ink-950"
                >
                  {verse.ar}
                </p>
                {verse.tr && (
                  <p className="mt-1.5 line-clamp-3 border-r-2 border-gold-400/45 pr-2.5 text-right text-[0.78rem] leading-6 text-ink-700">
                    {verse.tr}
                  </p>
                )}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5" role="group" aria-label="Ayet aksiyonları">
                <button
                  type="button"
                  data-action="bookmark"
                  onClick={onBookmark}
                  aria-pressed={bookmarked}
                  title={bookmarked ? 'Yer imini düzenle' : 'Ayete yer imi ekle'}
                  className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-gold-400/35 bg-parchment-50 px-1 py-2.5 text-center transition hover:border-gold-500 hover:bg-cream"
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                      bookmarked ? 'bg-emerald-deep text-cream' : 'bg-emerald-soft text-emerald-deep'
                    }`}
                    aria-hidden="true"
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={bookmarked ? 'currentColor' : 'none'}
                    />
                  </span>
                  <span className="text-[0.68rem] font-extrabold text-ink-950">İşaret</span>
                </button>

                <button
                  type="button"
                  data-action="copy"
                  onClick={() => void handleCopy()}
                  className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-gold-400/35 bg-parchment-50 px-1 py-2.5 text-center transition hover:border-gold-500 hover:bg-cream"
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                      copied ? 'bg-emerald-deep text-cream' : 'bg-emerald-soft text-emerald-deep'
                    }`}
                    aria-hidden="true"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </span>
                  <span className="whitespace-nowrap text-[0.68rem] font-extrabold text-ink-950">
                    {copied ? 'Kopyalandı' : 'Kopyala'}
                  </span>
                </button>

                <button
                  type="button"
                  data-action="words"
                  onClick={openWords}
                  className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-gold-400/35 bg-parchment-50 px-1 py-2.5 text-center transition hover:border-gold-500 hover:bg-cream"
                >
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep sm:h-9 sm:w-9"
                    aria-hidden="true"
                  >
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="text-[0.68rem] font-extrabold text-ink-950">Sözlük</span>
                </button>

                <button
                  type="button"
                  data-action="tafsir"
                  onClick={openTafsir}
                  className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-gold-400/35 bg-parchment-50 px-1 py-2.5 text-center transition hover:border-gold-500 hover:bg-cream"
                >
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep sm:h-9 sm:w-9"
                    aria-hidden="true"
                  >
                    <ScrollText className="h-4 w-4" />
                  </span>
                  <span className="text-[0.68rem] font-extrabold text-ink-950">Tefsir</span>
                </button>
              </div>

              {copyError && (
                <p role="alert" className="mt-2.5 text-center text-xs font-semibold text-[#b85644]">
                  Metin panoya kopyalanamadı. Lütfen tekrar deneyin.
                </p>
              )}
            </>
          )}

          {view === 'words' && (
            <div>
              {wordsState.status === 'loading' && (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gold-400/25 bg-parchment-50 px-4 py-10 text-center">
                  <LoaderCircle className="h-5 w-5 animate-spin text-emerald-deep" aria-hidden="true" />
                  <p className="text-sm font-semibold text-ink-500">Kelime sözlüğü yükleniyor…</p>
                </div>
              )}
              {wordsState.status === 'error' && (
                <div className="rounded-2xl border border-gold-400/30 bg-parchment-50 px-4 py-7 text-center" role="alert">
                  <WifiOff className="mx-auto h-5 w-5 text-gold-600" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-ink-700">{wordsState.message}</p>
                  <button
                    type="button"
                    onClick={loadWords}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-bold text-cream transition hover:bg-emerald-mid"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Tekrar dene
                  </button>
                </div>
              )}
              {wordsState.status === 'ready' && (
                <div>
                  <WordList words={wordsState.data.words} />
                  <p className="mt-3 text-[0.6rem] font-semibold leading-4 text-ink-500">
                    Kelime ve anlam: Quran.com API v4 · Kök: Quranic Arabic Corpus
                    {wordsState.data.cached ? ' · önbellekten' : ''}
                  </p>
                </div>
              )}
            </div>
          )}

          {view === 'tafsir' && (
            <div>
              {tafsirState.status === 'loading' && (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gold-400/25 bg-parchment-50 px-4 py-10 text-center">
                  <LoaderCircle className="h-5 w-5 animate-spin text-emerald-deep" aria-hidden="true" />
                  <p className="text-sm font-semibold text-ink-500">Tefsir yükleniyor…</p>
                </div>
              )}
              {tafsirState.status === 'error' && (
                <div className="rounded-2xl border border-gold-400/30 bg-parchment-50 px-4 py-7 text-center" role="alert">
                  <WifiOff className="mx-auto h-5 w-5 text-gold-600" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-ink-700">{tafsirState.message}</p>
                  <button
                    type="button"
                    onClick={loadTafsir}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-bold text-cream transition hover:bg-emerald-mid"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Tekrar dene
                  </button>
                </div>
              )}
              {tafsirState.status === 'ready' && <TafsirBody result={tafsirState.data} />}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
