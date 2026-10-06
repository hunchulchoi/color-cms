export type AuthoringOption = {
  id?: string | null
  optionKey?: string
  label: string
}
const validKey = (key: unknown): key is string =>
  typeof key === 'string' && key.length <= 120 && /^[a-zA-Z0-9_-]+$/.test(key)
export function ensureOptionKeys<T extends AuthoringOption>(
  options: T[],
  previous: T[] = [],
  makeKey = () => `choice-${crypto.randomUUID()}`,
): (T & { optionKey: string })[] {
  if (!Array.isArray(options)) throw new Error('선택지를 확인하세요.')
  const used = new Set<string>()
  return options.map((item) => {
    if (!item || typeof item !== 'object')
      throw new Error('선택지를 확인하세요.')
    const original = item.id
      ? previous.find((old) => old.id === item.id)
      : undefined
    if (
      original?.optionKey &&
      item.optionKey &&
      item.optionKey !== original.optionKey
    )
      throw new Error('기존 선택지 연결은 유지해야 합니다. 이름만 수정하세요.')
    const key = original?.optionKey || item.optionKey || makeKey()
    if (!validKey(key)) throw new Error('선택지 연결을 확인하세요.')
    if (used.has(key))
      throw new Error('선택지 연결은 문항 안에서 중복될 수 없습니다.')
    used.add(key)
    return { ...item, optionKey: key }
  })
}
export function validateQuizOptions(
  value: unknown,
  min: number,
  max = Infinity,
): true | string {
  if (!Array.isArray(value) || value.length < min || value.length > max)
    return `선택지는 ${min}개 이상${Number.isFinite(max) ? ` ${max}개 이하` : ''}로 입력하세요.`
  if (
    value.some(
      (item) =>
        !item ||
        !validKey(item.optionKey) ||
        typeof item.label !== 'string' ||
        !item.label.trim(),
    )
  )
    return '선택지 이름과 연결을 확인하세요.'
  return (
    new Set(value.map((item) => item.optionKey)).size === value.length ||
    '선택지 연결은 문항 안에서 중복될 수 없습니다.'
  )
}
type RuleSummary = {
  id: number
  q1OptionKey: string
  _status?: string | null
  q2Options: { resultColor: number | { _status?: string | null } | null }[]
}
export type ConnectionStatus =
  'missing' | 'duplicate' | 'draft' | 'invalid-result' | 'ready'
export const CONNECTION_LABELS: Record<ConnectionStatus, string> = {
  missing: '두 번째 질문 없음',
  duplicate: '분기 중복',
  draft: '두 번째 질문 미발행',
  'invalid-result': '결과 누락 또는 미발행',
  ready: '공개 연결 완료',
}
export function quizConnectionSummary(
  question: { options: AuthoringOption[] },
  rules: RuleSummary[],
) {
  return question.options.map((option) => {
    const matches = rules.filter(
      (rule) => rule.q1OptionKey === option.optionKey,
    )
    const rule = matches[0]
    const status: ConnectionStatus =
      matches.length > 1
        ? 'duplicate'
        : !rule
          ? 'missing'
          : rule._status !== 'published'
            ? 'draft'
            : rule.q2Options.length < 2 ||
                rule.q2Options.some(
                  (option) =>
                    !option.resultColor ||
                    typeof option.resultColor !== 'object' ||
                    option.resultColor._status !== 'published',
                )
              ? 'invalid-result'
              : 'ready'
    return {
      key: option.optionKey || '',
      label: option.label,
      status,
      statusLabel: CONNECTION_LABELS[status],
      ruleID: rule?.id,
    }
  })
}
