export const PAGE_TYPES = ['system', 'page', 'post'] as const
export type PageType = (typeof PAGE_TYPES)[number]

export const SYSTEM_PAGES = {
  home: {
    label: '홈',
    path: '/',
    contentCollections: ['dictionary', 'pages', 'galleries'],
    editableAreas: [
      '히어로·배너',
      '섹션 문구·버튼',
      '섹션 순서·노출',
      '추천 콘텐츠',
    ],
  },
  dictionary: {
    label: '컬러 사전',
    path: '/dictionary',
    contentCollections: ['dictionary'],
    editableAreas: [
      '화면 제목·소개·배너',
      '검색 안내·추천 검색어',
      '빈 결과 문구',
    ],
  },
  'my-color': {
    label: '나의 컬러 찾기',
    path: '/my-color',
    contentCollections: ['quiz-questions', 'quiz-rules', 'dictionary'],
    editableAreas: [
      '시작·분석·결과 문구',
      '화면 이미지·버튼',
      '운영 퀴즈 선택',
    ],
  },
  gallery: {
    label: '컬러 갤러리',
    path: '/gallery',
    contentCollections: ['galleries', 'gallery-categories'],
    editableAreas: ['화면 제목·소개·배너', '빈 상태 문구', '목록 정렬·노출'],
  },
  stories: {
    label: '색의 이야기',
    path: '/stories',
    contentCollections: ['pages'],
    editableAreas: [
      '화면 제목·소개·배너',
      '검색·빈 상태 문구',
      '목록 정렬·노출',
    ],
  },
} as const

export type SystemPageKey = keyof typeof SYSTEM_PAGES

export const PAGE_TYPE_OPTIONS = [
  { label: '기능 화면', value: 'system' },
  { label: '일반 페이지', value: 'page' },
  { label: '포스트', value: 'post' },
] satisfies { label: string; value: PageType }[]

export const SYSTEM_PAGE_OPTIONS = Object.entries(SYSTEM_PAGES).map(
  ([value, definition]) => ({ label: definition.label, value }),
)

export type PageIdentity = {
  pageType?: PageType | null
  systemKey?: SystemPageKey | null
  slug: string
}

export function isSystemPageKey(value: unknown): value is SystemPageKey {
  return typeof value === 'string' && Object.hasOwn(SYSTEM_PAGES, value)
}

export function pageTypeFromDocument(page: {
  pageType?: PageType | null
  category?: string | null
}): PageType {
  if (page.pageType) return page.pageType
  // Preserve the old public-list membership during migration/restoration.
  return ['안내', '아카이브 소개'].includes(page.category || '')
    ? 'page'
    : 'post'
}

export function pageCategoryTitle(page: {
  pageType?: PageType | null
  category?: string | null
  postCategory?: number | { title?: string | null } | null
}): string {
  if (
    page.pageType === 'post' &&
    typeof page.postCategory === 'object' &&
    page.postCategory
  )
    return page.postCategory.title || page.category || ''
  return page.category || ''
}

export function systemPagePath(key: SystemPageKey): string {
  if (!isSystemPageKey(key)) throw new Error('알 수 없는 기능 화면입니다.')
  return SYSTEM_PAGES[key].path
}

export function validatePageIdentity(value: {
  pageType?: unknown
  systemKey?: unknown
  slug?: unknown
}): true | string {
  if (
    value.pageType != null &&
    !PAGE_TYPES.some((type) => type === value.pageType)
  )
    return '기능 화면, 일반 페이지 또는 포스트를 선택하세요.'
  if (
    typeof value.slug !== 'string' ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)
  )
    return 'URL 이름은 영문 소문자·숫자·하이픈으로 입력하세요.'
  if (value.pageType === 'system') {
    if (!isSystemPageKey(value.systemKey))
      return '연결할 기능 화면을 선택하세요.'
    if (value.slug !== value.systemKey)
      return '기능 화면의 URL 이름은 변경할 수 없습니다.'
  } else if (value.systemKey != null && value.systemKey !== '') {
    return '일반 페이지와 포스트에는 기능 화면을 연결할 수 없습니다.'
  }
  return true
}

export function pagePublicPath(page: PageIdentity): string {
  const result = validatePageIdentity(page)
  if (result !== true) throw new Error(result)
  if (page.pageType === 'system' && isSystemPageKey(page.systemKey))
    return systemPagePath(page.systemKey)
  // General pages, posts and existing unclassified documents retain their URL.
  return `/pages/${page.slug}`
}

const INTERNAL_ROUTE_ROOTS = [
  '/admin',
  '/api',
  '/_next',
  '/media',
  '/demo-login',
  '/pages',
]
const METADATA_ROUTES = [
  '/sitemap.xml',
  '/robots.txt',
  '/icon.svg',
  '/favicon.ico',
  '/opengraph-image',
]

/** Reserved for route owners; internal page links must use pagePublicPath. */
export function isReservedPublicPath(value: string): boolean {
  if (!value.startsWith('/') || value.startsWith('//')) return true
  let path: string
  try {
    path = decodeURIComponent(value.split(/[?#]/, 1)[0])
  } catch {
    return true
  }
  if (
    path.includes('\\') ||
    path.includes('//') ||
    path.split('/').some((segment) => segment === '.' || segment === '..')
  )
    return true
  if (path.length > 1) path = path.replace(/\/+$/, '')
  if (path === '/') return true
  return [
    ...INTERNAL_ROUTE_ROOTS,
    ...METADATA_ROUTES,
    ...Object.values(SYSTEM_PAGES)
      .map(({ path }) => path)
      .filter((path) => path !== '/'),
  ].some((root) => path === root || path.startsWith(`${root}/`))
}
