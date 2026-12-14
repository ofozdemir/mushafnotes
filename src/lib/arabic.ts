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
