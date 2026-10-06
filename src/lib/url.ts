export const urlValidator = (value: unknown) => {
  if (!value) return true
  try {
    const url = new URL(String(value))
    return (
      (['https:', 'http:'].includes(url.protocol) &&
        !url.username &&
        !url.password) ||
      'HTTP 또는 HTTPS 링크를 입력하세요.'
    )
  } catch {
    return '올바른 URL을 입력하세요.'
  }
}
