import { BookmarkPlus, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

export interface BookmarkDraft {
  id?: number
  page: number
  surah?: number
  verseKey?: string
  line?: number
  defaultName: string
}

interface BookmarkDialogProps {
  draft: BookmarkDraft
  onSave: (name: string) => void
  onCancel: () => void
}

export function BookmarkDialog({ draft, onSave, onCancel }: BookmarkDialogProps) {
  const [name, setName] = useState(draft.defaultName)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.focus()
    input.select()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    onSave(trimmed || draft.defaultName)
  }

  const context =
    draft.verseKey && draft.line !== undefined
      ? `${draft.page}. sayfa · Ayet ${draft.verseKey} · Defter satırı ${draft.line + 1}`
      : draft.verseKey
        ? `${draft.page}. sayfa · Ayet ${draft.verseKey}`
        : `${draft.page}. sayfa · Defter satırı ${(draft.line ?? 0) + 1}`

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center px-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm"
        aria-label="Yer imi penceresini kapat"
        onClick={onCancel}
      />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookmark-dialog-title"
        className="relative w-full max-w-sm rounded-2xl border border-gold-400/45 bg-cream p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="bookmark-dialog-title"
              className="font-display flex items-center gap-2 text-lg font-semibold text-ink-950"
            >
              <BookmarkPlus className="h-4.5 w-4.5 text-gold-500" aria-hidden="true" />
              {draft.id !== undefined ? 'Yer İmi Düzenle' : 'Yer İmi Ekle'}
            </h2>
            <p className="mt-1 text-xs font-semibold text-ink-500">{context}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-deep/10 bg-parchment-50 text-ink-700 transition hover:border-gold-400 hover:text-emerald-deep"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label className="mt-4 block">
          <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-ink-500">
            Yer imi adı
          </span>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            placeholder="Örn. Sabır ayeti notum"
            className="mt-1.5 w-full rounded-xl border border-gold-400/35 bg-parchment-50 px-3 py-2.5 text-sm text-ink-950 outline-none transition placeholder:text-ink-500/60 focus:border-gold-500"
          />
        </label>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-gold-400/35 px-4 py-2 text-xs font-bold text-ink-700 transition hover:bg-parchment-100"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            className="rounded-full bg-emerald-deep px-5 py-2 text-xs font-bold text-cream transition hover:bg-emerald-mid"
          >
            Kaydet
          </button>
        </div>
      </form>
    </div>
  )
}
