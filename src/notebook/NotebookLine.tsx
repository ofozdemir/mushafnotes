import { BookmarkPlus } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { NotebookFont } from '../hooks/useReaderSettings'
import { toggleWrap } from './formatting'
import { RichText } from './RichText'

interface NotebookLineProps {
  page: number
  line: number
  text: string
  font: NotebookFont
  editing: boolean
  highlighted: boolean
  caretPosition?: number
  onStartEdit: (line: number) => void
  onCommit: (line: number, text: string) => void
  onFlush: (page: number, line: number) => void
  onSplit: (line: number, left: string, right: string) => void
  onFinishEdit: (line: number) => void
  onMove: (line: number) => void
  onBookmark: (line: number) => void
}

const fontClass = (font: NotebookFont) =>
  font === 'caveat' ? 'font-hand text-[1.32rem]' : 'font-hand-print text-[0.96rem]'

export function NotebookLine({
  page,
  line,
  text,
  font,
  editing,
  highlighted,
  caretPosition,
  onStartEdit,
  onCommit,
  onFlush,
  onSplit,
  onFinishEdit,
  onMove,
  onBookmark,
}: NotebookLineProps) {
  const [draft, setDraft] = useState(text)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const skipBlurCommitRef = useRef(false)

  // Dışarıdan gelen güncellemeleri (sayfa değişimi vb.) düzenleme dışında yansıt.
  useEffect(() => {
    if (!editing) setDraft(text)
  }, [text, editing])

  // Düzenleme başladığında imleci istenen konuma (yoksa satır sonuna) yerleştir.
  useEffect(() => {
    if (!editing) return
    const input = inputRef.current
    if (!input) return
    skipBlurCommitRef.current = false
    input.focus({ preventScroll: true })
    const position = caretPosition !== undefined ? caretPosition : input.value.length
    try {
      input.setSelectionRange(position, position)
    } catch {
      // Seçim desteklenmiyorsa odak yeterlidir.
    }
    // caretPosition yalnızca odak başlangıcında kullanılır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  const commit = (value: string) => {
    onCommit(line, value)
  }

  const finish = () => {
    if (skipBlurCommitRef.current) {
      skipBlurCommitRef.current = false
      onFinishEdit(line)
      return
    }
    commit(draft)
    onFlush(page, line)
    onFinishEdit(line)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      const input = event.currentTarget
      const start = input.selectionStart ?? draft.length
      const end = input.selectionEnd ?? start
      const left = draft.slice(0, start)
      const right = draft.slice(end)
      skipBlurCommitRef.current = true
      onSplit(line, left, right)
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      finish()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      commit(draft)
      onMove(line - 1)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      commit(draft)
      onMove(line + 1)
      return
    }
    if (event.key === 'Backspace' && draft.length === 0) {
      event.preventDefault()
      onMove(line - 1)
      return
    }
    if ((event.metaKey || event.ctrlKey) && !event.altKey) {
      const lower = event.key.toLowerCase()
      const marker = lower === 'b' ? '*' : lower === 'i' ? '_' : ''
      if (marker) {
        event.preventDefault()
        const input = event.currentTarget
        const result = toggleWrap(draft, input.selectionStart ?? draft.length, input.selectionEnd ?? draft.length, marker)
        setDraft(result.text)
        commit(result.text)
        window.requestAnimationFrame(() => {
          const target = inputRef.current
          if (!target) return
          target.focus({ preventScroll: true })
          target.setSelectionRange(result.start, result.end)
        })
      }
    }
  }

  return (
    <div
      id={`defter-${page}-${line}`}
      data-notebook-line={line}
      onClick={() => {
        if (!editing) onStartEdit(line)
      }}
      className={`group relative flex h-8 items-center transition-colors ${
        editing ? 'bg-emerald-soft/25' : 'hover:bg-emerald-soft/15'
      } ${highlighted ? 'notebook-line-flash' : ''}`}
    >
      <span
        className="w-7 shrink-0 select-none pr-1 text-right text-[0.58rem] font-bold tabular-nums text-ink-500/60"
        aria-hidden="true"
      >
        {line + 1}
      </span>

      <div className="relative min-w-0 flex-1 pl-2">
        {editing ? (
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              commit(event.target.value)
            }}
            onBlur={finish}
            onKeyDown={handleKeyDown}
            aria-label={`${page}. sayfa defter ${line + 1}. satır`}
            className={`notebook-input h-8 w-full border-0 bg-transparent p-0 leading-8 text-ink-950 outline-none ${fontClass(font)}`}
            spellCheck={false}
            autoComplete="off"
          />
        ) : (
          <div
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onStartEdit(line)
              }
            }}
            aria-label={
              text
                ? `${line + 1}. satır: ${text} — düzenlemek için tıkla`
                : `${line + 1}. boş satır — yazmak için tıkla`
            }
            className={`flex h-8 w-full cursor-text items-center overflow-x-auto whitespace-pre leading-8 text-ink-950 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${fontClass(font)}`}
          >
            {text ? <RichText text={text} /> : null}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onBookmark(line)
        }}
        className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gold-600 opacity-70 transition hover:bg-gold-200/60 hover:text-emerald-deep focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        aria-label={`${line + 1}. defter satırına yer imi ekle`}
        title="Bu satıra yer imi ekle"
      >
        <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
