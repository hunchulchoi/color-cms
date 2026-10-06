import type { QuizRule } from '@/payload-types'
export async function loadQuizBranches(
  id: number | string,
  signal: AbortSignal,
) {
  const rules: QuizRule[] = []
  let page = 1
  while (true) {
    const params = new URLSearchParams({
      depth: '1',
      draft: 'true',
      limit: '100',
      page: String(page),
      'where[question][equals]': String(id),
    })
    const response = await fetch(`/api/quiz-rules?${params}`, { signal })
    if (!response.ok) throw new Error('분기 연결을 불러오지 못했습니다.')
    const data = await response.json()
    rules.push(...data.docs)
    if (!data.hasNextPage) return rules
    page++
  }
}
export function questionID(value: unknown): number | string | undefined {
  const id =
    value && typeof value === 'object'
      ? (value as { id?: unknown; value?: unknown }).id ||
        (value as { value?: unknown }).value
      : value
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0
    ? id
    : typeof id === 'string' &&
        /^[1-9]\d*$/.test(id) &&
        Number.isSafeInteger(Number(id))
      ? id
      : undefined
}
