import type {
  Dictionary,
  Gallery,
  GalleryCategory,
  Page,
} from '@/payload-types'
import type { DictionaryUI } from '../dictionary-ui'
import type { QuizModel } from '@/lib/quiz'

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
  sort: 'newest' | 'oldest' | 'title'
  selectedIDs: string
  query: string
  quizSlug: string
  dictionaryUI?: DictionaryUI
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
export function isFeatureType(value: unknown): value is FeatureType {
  return FEATURE_TYPES.some((type) => type === value)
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
  query = '',
  category = '',
) {
  return new URLSearchParams({
    kind,
    page: String(page),
    pageSize: String(settings.pageSize),
    sort: settings.sort,
    selectedIDs: settings.selectedIDs,
    query: query || settings.query,
    quizSlug: settings.quizSlug,
    category,
  })
}
