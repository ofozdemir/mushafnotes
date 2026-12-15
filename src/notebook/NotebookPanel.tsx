import { NotebookPen, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { usePageNotes } from '../hooks/usePageNotes'
import type { NotebookFont } from '../hooks/useReaderSettings'
import { NotebookLine } from './NotebookLine'

export interface NotebookTarget {
  page: number
  line: number
  nonce: number
}

interface NotebookPanelProps {
  page: number
  surahName?: string
  font: NotebookFont
  onFontChange: (font: NotebookFont) => void
  target: NotebookTarget | null
  onBookmarkLine: (page: number, line: number) => void
}

const MIN_LINES = 26

export function NotebookPanel({
  page,
  surahName,
  font,
  onFontChange,
  target,
  onBookmarkLine,
}: NotebookPanelProps) {
  const { notes, loaded, setLine, flushLine, replaceNotes } = usePageNotes(page)
  const [editingLine, setEditingLine] = useState<number | null>(null)
  const [extraLines, setExtraLines] = useState(0)
  const [highlightLine, setHighlightLine] = useState<number | null>(null)
  const [caretTarget, setCaretTarget] = useState<{ line: number; position: number } | null>(null)
  const [lineResetNonce, setLineResetNonce] = useState(0)

  const maxNoteLine = useMemo(() => {
    const keys = Object.keys(notes).map(Number)
    return keys.length > 0 ? Math.max(...keys) : -1
  }, [notes])

  const lineCount = Math.max(MIN_LINES, maxNoteLine + 4) + extraLines
  const noteCount = Object.keys(notes).length

  // Sayfa değişince düzenleme durumunu sıfırla.
  useEffect(() => {
    setEditingLine(null)
    setExtraLines(0)
    setHighlightLine(null)
    setCaretTarget(null)
  }, [page])

  // Yer iminden gelen satır hedefini kaydır ve vurgula.
  useEffect(() => {
    if (!target || target.page !== page) return
    const timer = window.setTimeout(() => {
      const element = document.getElementById(`defter-${page}-${target.line}`)
      element?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      setHighlightLine(target.line)
    }, 80)
    const clearTimer = window.setTimeout(() => setHighlightLine(null), 3200)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(clearTimer)
    }
  }, [target, page])

  const moveTo = (line: number) => {
    setCaretTarget(null)
    if (line < 0) {
      setEditingLine(null)
      return
    }
    if (line >= lineCount) setExtraLines((value) => value + (line - lineCount + 1))
    setEditingLine(line)
  }

  const handleSplit = (line: number, left: string, right: string) => {
    const next: Record<number, string> = {}
    for (const [key, value] of Object.entries(notes)) {
      const index = Number(key)
      if (index < line) next[index] = value
      else if (index > line) next[index + 1] = value
    }
    if (left) next[line] = left
    if (right) next[line + 1] = right
    replaceNotes(next)
    if (line + 1 >= lineCount) setExtraLines((value) => value + (line + 2 - lineCount))
    setLineResetNonce((value) => value + 1)
    setCaretTarget({ line: line + 1, position: 0 })
    setEditingLine(line + 1)
  }

  const toggleFont = (next: NotebookFont) => {
    if (next !== font) onFontChange(next)
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#fffdf8]">
      <div className="shrink-0 border-b border-gold-400/25 px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display flex items-center gap-1.5 text-[1.05rem] font-semibold text-ink-950">
              <NotebookPen className="h-4 w-4 text-gold-500" aria-hidden="true" />
              Çalışma Defteri
            </p>
            <p className="mt-0.5 truncate text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
              {page}. sayfa{surahName ? ` · ${surahName}` : ''} · {noteCount} not
            </p>
          </div>
          <div
            className="flex shrink-0 rounded-full border border-gold-400/35 bg-parchment-50 p-0.5"
            role="group"
            aria-label="Defter yazı tipi"
          >
            <button
              type="button"
              onClick={() => toggleFont('caveat')}
              aria-pressed={font === 'caveat'}
              className={`font-hand rounded-full px-2.5 py-1 text-[0.95rem] leading-none transition ${
                font === 'caveat'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Caveat el yazısı"
            >
              Caveat
            </button>
            <button
              type="button"
              onClick={() => toggleFont('architects')}
              aria-pressed={font === 'architects'}
              className={`font-hand-print rounded-full px-2.5 py-1 text-[0.7rem] leading-none transition ${
                font === 'architects'
                  ? 'bg-emerald-deep text-cream shadow-sm'
                  : 'text-ink-700 hover:text-emerald-deep'
              }`}
              title="Architects Daughter el yazısı"
            >
              Architects
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="notebook-paper overflow-hidden rounded-xl border border-gold-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_26px_-24px_rgba(19,32,27,0.45)]">
          {!loaded ? (
            <div className="px-4 py-10 text-center text-xs font-semibold text-ink-500">
              Defter yükleniyor…
            </div>
          ) : (
            <div className="notebook-lines py-0">
              {Array.from({ length: lineCount }, (_, line) => (
                <NotebookLine
                  key={`${line}-${lineResetNonce}`}
                  page={page}
                  line={line}
                  text={notes[line] ?? ''}
                  font={font}
                  editing={editingLine === line}
                  highlighted={highlightLine === line}
                  caretPosition={caretTarget?.line === line ? caretTarget.position : undefined}
                  onStartEdit={(targetLine) => {
                    setCaretTarget(null)
                    setEditingLine(targetLine)
                  }}
                  onCommit={(targetLine, text) => setLine(targetLine, text)}
                  onFlush={flushLine}
                  onSplit={handleSplit}
                  onFinishEdit={(targetLine) =>
                    setEditingLine((current) => (current === targetLine ? null : current))
                  }
                  onMove={moveTo}
                  onBookmark={(targetLine) => onBookmarkLine(page, targetLine)}
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExtraLines((value) => value + 10)}
          className="mx-auto mt-3 flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-parchment-50 px-3.5 py-1.5 text-[0.68rem] font-bold text-emerald-deep transition hover:border-gold-500 hover:bg-cream"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Satır ekle
        </button>

        {noteCount === 0 && loaded && (
          <p className="mt-3 px-3 text-center text-[0.7rem] leading-5 text-ink-500">
            Bir satıra tıklayıp yazmaya başlayın; notlarınız sayfa ve satır numarasıyla otomatik
            kaydedilir. Enter ile alt satıra geçebilirsiniz.
          </p>
        )}
      </div>

      <div className="shrink-0 border-t border-gold-400/25 bg-parchment-50/70 px-4 py-2 text-[0.62rem] leading-[1.15rem] text-ink-500">
        <p>
          Biçimlendirme:{' '}
          <code className="rounded bg-cream px-1 font-semibold text-emerald-deep">*kalın*</code>{' '}
          <code className="rounded bg-cream px-1 font-semibold text-emerald-deep">_italik_</code>{' '}
          <code className="rounded bg-cream px-1 font-semibold text-emerald-deep">~çizili~</code>{' '}
          <code className="rounded bg-cream px-1 font-semibold text-emerald-deep">`vurgu`</code>{' '}
          <code className="rounded bg-cream px-1 font-semibold text-emerald-deep">==fosforlu==</code>
        </p>
        <p className="mt-0.5">Aktif satırda Ctrl/Cmd + B kalın, Ctrl/Cmd + I italik yapar.</p>
      </div>
    </div>
  )
}
