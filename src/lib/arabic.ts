const arabicIndicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

export function toArabicIndic(value: number) {
  return String(value)
    .split('')
    .map((digit) => arabicIndicDigits[Number(digit)] ?? digit)
    .join('')
}

export function basmalaLine() {
  return 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
}

/**
 * Whole-word Lafzatullah / Rabb words (harakat, hamzat wasla, superscript alef,
 * tatweel and Quranic marks are stripped before comparison).
 */
const LAFZATULLAH_WORDS = new Set([
  'الله',
  'لله',
  'بالله',
  'تالله',
  'والله',
  'فالله',
  'اللهم',
  'رب',
  'ربي',
  'ربك',
  'ربكم',
  'ربه',
  'ربهم',
  'ربنا',
])

const arabicLetterPattern = /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF]/g
const alefVariantsPattern = /[\u0671\u0622\u0623\u0625]/g
const alefMaksuraPattern = /\u0649/g

/** Letters-only comparison key for an Arabic word (keeps the display text untouched). */
export function arabicWordKey(text: string) {
  return (text.match(arabicLetterPattern) ?? [])
    .join('')
    .replace(alefVariantsPattern, '\u0627')
    .replace(alefMaksuraPattern, '\u064A')
}

export function isLafzatullahWord(text: string) {
  return LAFZATULLAH_WORDS.has(arabicWordKey(text))
}

export type ArabicTextSegment =
  | { kind: 'word'; text: string; lafzatullah: boolean }
  | { kind: 'waqf'; text: string }
  | { kind: 'space'; text: string }

const waqfMarkPattern = /[\u06D6-\u06DC\u06DE\u06E9]/
const wordLetterPattern = /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF]/

/**
 * Splits Arabic text on whitespace only. A segment is highlighted as a whole
 * word (Lafzatullah/Rabb) or as a standalone waqf mark; marks glued inside a
 * word (e.g. U+06DC on a letter) are never split out so Arabic shaping stays intact.
 */
export function splitArabicText(text: string): ArabicTextSegment[] {
  return (text.match(/\s+|\S+/g) ?? []).map((chunk) => {
    if (/^\s+$/.test(chunk)) return { kind: 'space', text: chunk }
    if (waqfMarkPattern.test(chunk) && !wordLetterPattern.test(chunk)) {
      return { kind: 'waqf', text: chunk }
    }
    return { kind: 'word', text: chunk, lafzatullah: isLafzatullahWord(chunk) }
  })
}
