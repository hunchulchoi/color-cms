import { resolveFeature } from '@/lib/visual/resolve-feature'
import {
  FEATURE_DEFAULTS,
  featureIDs,
  isFeatureType,
} from '@/lib/visual/features'
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const kind = params.get('kind')
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)
  const pageSize = Number(params.get('pageSize') || 12)
  const category = params.get('category') || ''
  if (
    !isFeatureType(kind) ||
    !['newest', 'oldest', 'title', 'selected'].includes(sort) ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 48 ||
    (category &&
      (!/^(?:0|[1-9]\d*)$/.test(category) ||
        !Number.isSafeInteger(Number(category))))
  )
    return Response.json(
      { error: '콘텐츠 조회 설정을 확인하세요.' },
      { status: 400 },
    )
  const selectedIDs = params.get('selectedIDs') || ''
  const query = params.get('query') || ''
  const quizSlug = params.get('quizSlug') || ''
  const categoryOrder = params.get('categoryOrder') || ''
  if (
    selectedIDs.length > 10000 ||
    !/^(?:[1-9]\d*(?:,[1-9]\d*)*)?$/.test(selectedIDs) ||
    (selectedIDs &&
      featureIDs(selectedIDs).length !==
        new Set(selectedIDs.split(',')).size) ||
    query.length > 80 ||
    quizSlug.length > 120 ||
    categoryOrder.length > 10000 ||
    !/^(?:[1-9]\d*(?:,[1-9]\d*)*)?$/.test(categoryOrder) ||
    (categoryOrder &&
      featureIDs(categoryOrder).length !== categoryOrder.split(',').length)
  )
    return Response.json(
      { error: '콘텐츠 조회 조건을 확인하세요.' },
      { status: 400 },
    )
  const settings = {
    ...FEATURE_DEFAULTS,
    pageSize,
    sort: sort as typeof FEATURE_DEFAULTS.sort,
    selectedIDs,
    query,
    quizSlug,
    categoryOrder,
  }
  const result = await resolveFeature(kind, settings, page, query, category)
  return Response.json(result)
}
