import type {
  Dictionary,
  Gallery,
  GalleryCategory,
  Page,
  Media,
} from '@/payload-types'
import type { DictionaryUI } from '../dictionary-ui'
import type { QuizUI } from '../quiz-ui'
import type { ListingUI } from '../listing-ui'
import type { QuizModel } from '@/lib/quiz'
import type { VisualData } from './types'

export const FEATURE_TYPES = [
  'ColorSearch',
  'ColorList',
  'Quiz',
  'GalleryFeed',
  'PostFeed',
] as const
export type FeatureType = (typeof FEATURE_TYPES)[number]
export type FeatureSettings = {
  title: string
  description: string
  emptyText: string
  pageSize: number
  sort: 'newest' | 'oldest' | 'title' | 'selected'
  selectedIDs: string
  query: string
  quizSlug: string
  dictionaryUI?: DictionaryUI
  quizUI?: QuizUI
  quizIntroImage?: Media | null
  quizCalculatingImage?: Media | null
  quizResultImage?: Media | null
  quizShareImage?: Media | null
  listingUI?: ListingUI
  categoryOrder?: string
}
export type FeatureData = {
  kind: FeatureType
  colors?: Dictionary[]
  galleries?: Gallery[]
  posts?: Page[]
  categories?: { id: number; title: string }[] | GalleryCategory[]
  quiz?: QuizModel | null
  totalDocs: number
  page: number
  totalPages: number
  hasNextPage: boolean
  category?: string
}
export const FEATURE_DEFAULTS: FeatureSettings = {
  title: '',
  description: '',
  emptyText: '공개된 콘텐츠를 준비하고 있습니다.',
  pageSize: 12,
  sort: 'newest',
  selectedIDs: '',
  query: '',
  quizSlug: '',
}
export function publicFeatureSettings(
  settings: FeatureSettings,
): FeatureSettings {
  const keys: (keyof FeatureSettings)[] = [
    ...(Object.keys(FEATURE_DEFAULTS) as (keyof FeatureSettings)[]),
    'dictionaryUI',
    'quizUI',
    'quizIntroImage',
    'quizCalculatingImage',
    'quizResultImage',
    'quizShareImage',
    'listingUI',
    'categoryOrder',
  ]
  // Puck adds callbacks under `puck`; only persisted fields may cross RSC.
  return {
    ...FEATURE_DEFAULTS,
    ...Object.fromEntries(
      keys
        .filter((key) => settings[key] !== undefined)
        .map((key) => [key, settings[key]]),
    ),
  }
}
export function isFeatureType(value: unknown): value is FeatureType {
  return FEATURE_TYPES.some((type) => type === value)
}
export function findFeatureSettings(
  data: VisualData | undefined,
  kind: FeatureType,
): FeatureSettings | undefined {
  function visit(content: VisualData['content']): FeatureSettings | undefined {
    for (const item of content) {
      if (isFeatureType(item.type) && item.type === kind)
        return item.props as FeatureSettings
      if (item.type === 'Columns') {
        const found =
          visit(item.props.left as VisualData['content']) ||
          visit(item.props.right as VisualData['content'])
        if (found) return found
      }
    }
  }
  return data ? visit(data.content) : undefined
}
export function featureIDs(value: string): number[] {
  return [...new Set(value.split(',').filter(Boolean).map(Number))].filter(
    (id) => Number.isSafeInteger(id) && id > 0,
  )
}
export function featureParameters(
  kind: FeatureType,
  settings: FeatureSettings,
  page = 1,
  query?: string,
  category = '',
) {
  return new URLSearchParams({
    kind,
    page: String(page),
    pageSize: String(settings.pageSize),
    sort: settings.sort,
    selectedIDs: settings.selectedIDs,
    query: query ?? settings.query,
    categoryOrder: settings.categoryOrder || '',
    quizSlug: settings.quizSlug,
    category,
  })
}
