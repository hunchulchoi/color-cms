export const DICTIONARY_UI = {
  searchLabel: '컬러 사전 검색',
  placeholder: '색 이름, 느낌, 초성으로 검색해보세요',
  recommendationsLabel: '이렇게 찾아보세요',
  recommendations: '숲\n노을\nㅅㅎ\n#D9A38F',
  allTitle: '모든 색의 기록',
  resultsTitle: '“{query}” 검색 결과',
  countLabel: '{count}개의 색',
  loadingText: '검색 중…',
  errorText: '검색 결과를 불러오지 못했습니다. 다시 시도해주세요.',
  emptyTitle: '아직 기록하지 않은 색이에요.',
  emptyText: '다른 이름이나 초성으로 찾아보세요.',
  clearLabel: '검색어 지우기',
  allButton: '전체 색 보기',
  previousLabel: '이전',
  nextLabel: '다음',
  detailEyebrow: 'A STORY IN EVERY SHADE',
  detailSwatchLabel: 'COLOR ARCHIVE',
  breadcrumbLabel: '컬러 사전',
  returnLabel: '← 다른 색 둘러보기',
  quizLabel: '나의 컬러 찾기 ↗',
}
export type DictionaryUI = typeof DICTIONARY_UI
export const DICTIONARY_LABELS: Record<keyof DictionaryUI, string> = {
  searchLabel: '검색 접근성 이름',
  placeholder: '검색 입력 안내',
  recommendationsLabel: '추천 검색어 안내',
  recommendations: '추천 검색어 (한 줄에 하나, 최대 12개)',
  allTitle: '전체 목록 제목',
  resultsTitle: '검색 결과 제목 ({query} 사용)',
  countLabel: '결과 수 안내 ({count} 사용)',
  loadingText: '검색 중 안내',
  errorText: '검색 오류 안내',
  emptyTitle: '빈 결과 제목',
  emptyText: '빈 결과 설명',
  clearLabel: '검색어 지우기',
  allButton: '전체 목록 버튼',
  previousLabel: '이전 페이지',
  nextLabel: '다음 페이지',
  detailEyebrow: '상세 화면 작은 제목',
  detailSwatchLabel: '상세 컬러칩 작은 문구',
  breadcrumbLabel: '상세 경로 이름',
  returnLabel: '상세 → 사전 버튼',
  quizLabel: '상세 → 퀴즈 버튼',
}
export function recommendedTerms(value: string): string[] {
  return [
    ...new Set(
      value
        .split('\n')
        .map((word) => word.trim())
        .filter(Boolean),
    ),
  ]
}
export function dictionaryUI(value?: unknown): DictionaryUI {
  if (value == null) return { ...DICTIONARY_UI }
  if (typeof value !== 'object' || Array.isArray(value))
    throw new Error('사전 화면 문구를 확인하세요.')
  const input = value as Record<string, unknown>
  const result = { ...DICTIONARY_UI }
  for (const key of Object.keys(DICTIONARY_UI) as (keyof DictionaryUI)[]) {
    if (input[key] === undefined) continue
    const text = input[key]
    const max =
      key === 'recommendations'
        ? 1000
        : ['emptyText', 'errorText'].includes(key)
          ? 320
          : 160
    if (typeof text !== 'string' || text.length > max)
      throw new Error(`${DICTIONARY_LABELS[key]}: ${max}자 이하로 입력하세요.`)
    result[key] =
      key === 'recommendations'
        ? text.trim()
        : text.trim() || DICTIONARY_UI[key]
  }
  const terms = recommendedTerms(result.recommendations)
  if (terms.length > 12 || terms.some((term) => term.length > 80))
    throw new Error('추천 검색어는 80자 이하로 최대 12개를 입력하세요.')
  result.recommendations = terms.join('\n')
  return result
}
export function dictionaryText(
  template: string,
  values: { query?: string; count?: number },
): string {
  return template.replace(
    /\{(query|count)\}/g,
    (token, key: 'query' | 'count') =>
      values[key] === undefined ? token : String(values[key]),
  )
}
export type ScreenRequest = { query?: string; page: number; category: string }
export function screenRequest(
  params: { q?: unknown; page?: unknown; category?: unknown } = {},
): ScreenRequest {
  const page =
    typeof params.page === 'string' && /^[1-9]\d*$/.test(params.page)
      ? Number(params.page)
      : 1
  return {
    query: typeof params.q === 'string' ? params.q.slice(0, 80) : undefined,
    page: Number.isSafeInteger(page) ? page : 1,
    category:
      typeof params.category === 'string' ? params.category.slice(0, 80) : '',
  }
}
