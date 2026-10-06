export const LISTING_UI = {
  searchLabel: '장면 검색',
  placeholder: '제목으로 장면 찾기',
  searchButton: '검색',
  categoriesLabel: '갤러리 카테고리',
  allLabel: '전체',
  countLabel: '{count}개의 장면',
  loadingText: '콘텐츠를 불러오는 중…',
  errorText: '콘텐츠를 불러오지 못했습니다.',
  emptyTitle: '이 카테고리의 장면을 준비하고 있어요.',
  emptyText: '다른 검색어나 카테고리로 찾아보세요.',
  previousLabel: '이전',
  nextLabel: '다음',
  expandLabel: '{title} 이미지 확대',
  closeLabel: '확대 이미지 닫기',
  previousImage: '이전 이미지',
  nextImage: '다음 이미지',
  dialogLabel: '확대 이미지',
}
export type ListingUI = typeof LISTING_UI
export const LISTING_LABELS: Record<keyof ListingUI, string> = {
  searchLabel: '검색 이름',
  placeholder: '검색 입력 안내',
  searchButton: '검색 버튼',
  categoriesLabel: '카테고리 접근성 이름',
  allLabel: '전체 분류 버튼',
  countLabel: '결과 개수 안내 ({count} 사용)',
  loadingText: '목록 로딩 안내',
  errorText: '목록 오류 안내',
  emptyTitle: '빈 결과 제목',
  emptyText: '빈 결과 설명',
  previousLabel: '이전 페이지',
  nextLabel: '다음 페이지',
  expandLabel: '이미지 확대 버튼 ({title} 사용)',
  closeLabel: '확대 닫기 버튼',
  previousImage: '이전 이미지 버튼',
  nextImage: '다음 이미지 버튼',
  dialogLabel: '확대 이미지 접근성 이름',
}
export function listingUI(
  value?: unknown,
  kind: 'GalleryFeed' | 'PostFeed' = 'GalleryFeed',
): ListingUI {
  const result = {
    ...LISTING_UI,
    ...(kind === 'PostFeed'
      ? {
          searchLabel: '이야기 검색',
          placeholder: '제목, 태그, 본문으로 검색',
          categoriesLabel: '이야기 카테고리',
          countLabel: '{count}개의 이야기',
          emptyTitle: '아직 이 이야기를 찾지 못했어요.',
          emptyText: '다른 단어로 다시 찾아보세요.',
        }
      : {}),
  }
  if (value == null) return result
  if (typeof value !== 'object' || Array.isArray(value))
    throw new Error('목록 화면 문구를 확인하세요.')
  const input = value as Record<string, unknown>
  for (const key of Object.keys(result) as (keyof ListingUI)[]) {
    if (input[key] === undefined) continue
    const text = input[key]
    const max = key === 'emptyText' ? 500 : 160
    if (typeof text !== 'string' || text.length > max)
      throw new Error(`${LISTING_LABELS[key]}: ${max}자 이하로 입력하세요.`)
    result[key] = text.trim() || result[key]
  }
  return result
}
export function listingText(
  template: string,
  values: { count?: number; title?: string },
) {
  return template.replace(
    /\{(count|title)\}/g,
    (token, key: keyof typeof values) =>
      values[key] === undefined ? token : String(values[key]),
  )
}
export function orderedCategories<T extends { id: number; title: string }>(
  categories: T[],
  order: string,
) {
  const ids = order.split(',').filter(Boolean).map(Number)
  return [
    ...ids.flatMap((id) => categories.find((item) => item.id === id) || []),
    ...categories.filter((item) => !ids.includes(item.id)),
  ]
}
export function listingCategory(
  value: string,
  categories: { id: number; title: string }[],
) {
  if (!value) return ''
  const category = categories.find(
    (item) => String(item.id) === value || item.title === value,
  )
  return category ? String(category.id) : '0'
}
export function orderedPage<T extends { id: number }>(
  docs: T[],
  ids: number[],
  page: number,
  pageSize: number,
) {
  const found = new Map(docs.map((doc) => [doc.id, doc]))
  const rows = ids.flatMap((id) => found.get(id) || [])
  const totalDocs = rows.length,
    totalPages = Math.max(1, Math.ceil(totalDocs / pageSize))
  return {
    docs: rows.slice((page - 1) * pageSize, page * pageSize),
    totalDocs,
    totalPages,
    page,
    hasNextPage: page < totalPages,
  }
}
