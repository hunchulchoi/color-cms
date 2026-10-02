export const initials = [
  'ㄱ',
  'ㄲ',
  'ㄴ',
  'ㄷ',
  'ㄸ',
  'ㄹ',
  'ㅁ',
  'ㅂ',
  'ㅃ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅉ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
]
export function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}
export function hangulInitials(value: string): string {
  return [...value]
    .map((char) => {
      const code = char.charCodeAt(0) - 0xac00
      return code >= 0 && code <= 11171
        ? initials[Math.floor(code / 588)]
        : char
    })
    .join('')
}
export function searchText(values: string[]): string {
  return values
    .flatMap((value) => [
      normalizeSearch(value),
      normalizeSearch(hangulInitials(value)),
    ])
    .join(' ')
}
export function colorRGB(hex: string): string {
  return [1, 3, 5]
    .map((offset) => parseInt(hex.slice(offset, offset + 2), 16))
    .join(', ')
}
