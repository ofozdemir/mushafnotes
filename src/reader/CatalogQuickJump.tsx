import { ArrowLeftRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { QuranMeta } from '../lib/quran'

interface CatalogQuickJumpProps {
  meta: QuranMeta
  currentSurah?: number
  onGoToVerse: (surah: number, ayah: number) => void
}

export function CatalogQuickJump({ meta, currentSurah, onGoToVerse }: CatalogQuickJumpProps) {
  const [surah, setSurah] = useState(() => currentSurah ?? 1)
  const [ayah, setAyah] = useState('')
  const selected = meta.surahs.find((item) => item.number === surah) ?? meta.surahs[0]

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = Number(ayah)
    const safeAyah = Number.isFinite(parsed)
      ? Math.min(selected.versesCount, Math.max(1, Math.round(parsed)))
      : 1
    onGoToVerse(selected.number, safeAyah)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-b border-gold-400/20 bg-parchment-50/50 px-4 py-2.5"
      aria-label="Ayet numarasına hızlı git"
    >
      <p className="mb-1.5 flex items-center gap-1.5 text-[0.6rem] font-extrabold uppercase tracking-[0.13em] text-gold-600">
        <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
        Ayete hızlı git
      </p>
      <div className="flex items-end gap-1.5">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Sure seç</span>
          <select
            value={surah}
            aria-label="Sure seç"
            onChange={(event) => {
              setSurah(Number(event.target.value))
              setAyah('')
            }}
            className="w-full rounded-lg border border-gold-400/30 bg-parchment-50 px-2 py-1.5 text-[0.68rem] font-bold text-ink-900 outline-none focus:border-gold-500"
          >
            {meta.surahs.map((item) => (
              <option key={item.number} value={item.number}>
                {item.number}. {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="w-[4.6rem] shrink-0">
          <span className="sr-only">Ayet numarası</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={selected.versesCount}
            value={ayah}
            onChange={(event) => setAyah(event.target.value)}
            placeholder={`1–${selected.versesCount}`}
            aria-label="Ayet numarası"
            className="w-full rounded-lg border border-gold-400/30 bg-parchment-50 px-2 py-1.5 text-[0.68rem] font-bold text-ink-900 outline-none placeholder:text-ink-500/60 focus:border-gold-500"
          />
        </label>
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-emerald-deep px-2.5 py-1.5 text-[0.66rem] font-bold text-cream transition hover:bg-emerald-mid"
        >
          Git
        </button>
      </div>
    </form>
  )
}
