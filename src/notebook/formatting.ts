export type InlineTokenType = 'text' | 'bold' | 'italic' | 'del' | 'code' | 'mark'

export interface InlineToken {
  type: InlineTokenType
  value: string
}

const PATTERN = /(==[^=\n]+==|`[^`\n]+`|\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~)/g

export function parseInline(text: string): InlineToken[] {
  if (!text) return []
  const tokens: InlineToken[] = []
  let lastIndex = 0
  PATTERN.lastIndex = 0
  let match = PATTERN.exec(text)

  while (match) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    }
    const raw = match[0]
    const inner = raw.slice(2, -2)
    const wrapped = raw.slice(1, -1)
    if (raw.startsWith('==')) tokens.push({ type: 'mark', value: inner })
    else if (raw.startsWith('`')) tokens.push({ type: 'code', value: inner })
    else if (raw.startsWith('*')) tokens.push({ type: 'bold', value: wrapped })
    else if (raw.startsWith('_')) tokens.push({ type: 'italic', value: wrapped })
    else tokens.push({ type: 'del', value: wrapped })

    lastIndex = match.index + raw.length
    match = PATTERN.exec(text)
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) })
  }
  return tokens
}

const NOTE_BOOKMARK_TITLE_MAX = 60

/**
 * Defter satırındaki not metninden otomatik yer imi adı üretir.
 * Baş/son boşluklar ve satır içi markdown işaretleri temizlenir, metin
 * en fazla 60 karaktere kısaltılır; satır boşsa sayfa/satır varsayılanı döner.
 * `line` sıfır tabanlı satır indeksidir; gösterimde 1 tabanlı kullanılır.
 */
export function createLineBookmarkName(text: string, page: number, line: number): string {
  const clean = parseInline(text)
    .map((token) => token.value)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
  if (!clean) return `Sayfa ${page} · Satır ${line + 1}`
  if (clean.length <= NOTE_BOOKMARK_TITLE_MAX) return clean
  return `${clean.slice(0, NOTE_BOOKMARK_TITLE_MAX).trimEnd()}…`
}

export interface WrapResult {
  text: string
  start: number
  end: number
}

/** Seçili metni marker ile sarar; zaten sarılıysa markerları kaldırır. */
export function toggleWrap(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  marker: string,
): WrapResult {
  const start = Math.min(selectionStart, selectionEnd)
  const end = Math.max(selectionStart, selectionEnd)
  const selected = text.slice(start, end)
  const markerLength = marker.length

  if (selected.length > 0) {
    if (
      selected.startsWith(marker) &&
      selected.endsWith(marker) &&
      selected.length >= markerLength * 2
    ) {
      const inner = selected.slice(markerLength, -markerLength)
      return {
        text: text.slice(0, start) + inner + text.slice(end),
        start,
        end: start + inner.length,
      }
    }
    if (
      text.slice(Math.max(0, start - markerLength), start) === marker &&
      text.slice(end, end + markerLength) === marker
    ) {
      return {
        text: text.slice(0, start - markerLength) + selected + text.slice(end + markerLength),
        start: start - markerLength,
        end: end - markerLength,
      }
    }
    return {
      text: text.slice(0, start) + marker + selected + marker + text.slice(end),
      start: start + markerLength,
      end: end + markerLength,
    }
  }

  return {
    text: text.slice(0, start) + marker + marker + text.slice(start),
    start: start + markerLength,
    end: start + markerLength,
  }
}
