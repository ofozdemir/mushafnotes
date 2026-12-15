import { ArrowLeftRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { QuranMeta } from '../lib/quran'

interface HeaderQuickJumpProps {
  meta: QuranMeta
  currentSurah?: number
  onGoToVerse: (surah: number, ayah: number) => void
}

export function HeaderQuickJump({ meta, currentSurah, onGoToVerse }: HeaderQuickJumpProps) {
  const [surah, setSurah] = useState(() => currentSurah ?? 1)
  const [ayah, setAyah] = useState('')
  const selected = meta.surahs.find((item) => item.number === surah) ?? meta.surahs[0]

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = Number(ayah)
    const safeAyah = Number.isFinite(parsed) && ayah.trim() !== ''
      ? Math.min(selected.versesCount, Math.max(1, Math.round(parsed)))
      : 1
    onGoToVerse(selected.number, safeAyah)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="quick-jump pointer-events-auto hidden items-center gap-1 rounded-full border border-gold-400/35 bg-cream/85 p-1 shadow-[0_10px_24px_-18px_rgba(19,32,27,0.45)] backdrop-blur-md lg:flex"
      aria-label="Hızlı Git: sure ve ayet seç"
    >
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-soft/70 text-emerald-deep">
        <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <label className="min-w-0">
        <span className="sr-only">Sure seç</span>
        <select
          value={surah}
          aria-label="Sure seç"
          title="Sure seç"
          onChange={(event) => {
            setSurah(Number(event.target.value))
            setAyah('')
          }}
          className="h-8 max-w-[9.5rem] rounded-full border-0 bg-transparent pl-1.5 pr-1 text-[0.7rem] font-bold text-ink-900 outline-none focus-visible:outline-2 focus-visible:outline-gold-500"
        >
          {meta.surahs.map((item) => (
            <option key={item.number} value={item.number}>
              {item.number}. {item.name}
            </option>
          ))}
        </select>
      </label>
      <span className="h-4 w-px bg-gold-400/35" aria-hidden="true" />
      <label>
        <span className="sr-only">Ayet numarası</span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={selected.versesCount}
          value={ayah}
          onChange={(event) => setAyah(event.target.value)}
          placeholder="Ayet"
          aria-label="Ayet numarası"
          title={`1–${selected.versesCount} arası ayet numarası`}
          className="h-8 w-[3.6rem] rounded-full border-0 bg-transparent px-1.5 text-center text-[0.7rem] font-bold tabular-nums text-ink-900 outline-none placeholder:font-semibold placeholder:text-ink-500/70 focus-visible:outline-2 focus-visible:outline-gold-500"
        />
      </label>
      <button
        type="submit"
        className="h-8 shrink-0 rounded-full bg-emerald-deep px-3 text-[0.68rem] font-bold text-cream transition hover:bg-emerald-mid"
      >
        Git
      </button>
    </form>
  )
}
