import 'server-only'
import { cms, findColors, findPostCategories, findQuiz } from '@/lib/content'
import { normalizeSearch } from '@/lib/color'
import {
  featureIDs,
  type FeatureData,
  type FeatureSettings,
  type FeatureType,
} from './features'
import type { Where } from 'payload'

export async function resolveFeature(
  kind: FeatureType,
  settings: FeatureSettings,
  page = 1,
  query = '',
  category = '',
): Promise<FeatureData> {
  if (kind === 'ColorSearch') {
    const result = await findColors(query || settings.query, page)
    return {
      kind,
      colors: result.docs,
      totalDocs: result.totalDocs,
      page: result.page,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
    }
  }
  if (kind === 'Quiz')
    return {
      kind,
      quiz: await findQuiz(settings.quizSlug || undefined),
      totalDocs: 0,
      page: 1,
      totalPages: 1,
      hasNextPage: false,
    }
  const payload = await cms()
  const ids = featureIDs(settings.selectedIDs)
  const where: Where = {
    and: [
      { _status: { equals: 'published' } },
      ...(ids.length ? [{ id: { in: ids } }] : []),
    ],
  }
  const textQuery = query || settings.query
  const common = {
    overrideAccess: false,
    depth: 1,
    page,
    limit: settings.pageSize,
    where,
  }
  const sort =
    settings.sort === 'newest'
      ? '-createdAt'
      : settings.sort === 'oldest'
        ? 'createdAt'
        : 'title'
  if (kind === 'ColorList') {
    if (textQuery)
      where.and!.push({ searchText: { contains: normalizeSearch(textQuery) } })
    const result = await payload.find({
      ...common,
      collection: 'dictionary',
      sort: settings.sort === 'title' ? 'term' : sort,
    })
    return {
      kind,
      colors: result.docs,
      totalDocs: result.totalDocs,
      page: result.page || 1,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
    }
  }
  if (kind === 'PostFeed') {
    where.and!.push({ pageType: { equals: 'post' } })
    if (textQuery)
      where.and!.push({ searchText: { contains: normalizeSearch(textQuery) } })
    if (category)
      where.and!.push({ postCategory: { equals: Number(category) } })
    const [result, categories] = await Promise.all([
      payload.find({ ...common, collection: 'pages', sort }),
      findPostCategories(),
    ])
    return {
      kind,
      posts: result.docs,
      categories,
      totalDocs: result.totalDocs,
      page: result.page || 1,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
    }
  }
  if (category) where.and!.push({ category: { equals: Number(category) } })
  if (textQuery) where.and!.push({ title: { contains: textQuery } })
  const categories: NonNullable<FeatureData['categories']> = []
  let categoryPage = 1
  while (true) {
    const result = await payload.find({
      collection: 'gallery-categories',
      overrideAccess: false,
      depth: 0,
      limit: 100,
      page: categoryPage,
      sort: 'title',
    })
    categories.push(...result.docs)
    if (!result.hasNextPage) break
    categoryPage++
  }
  const result = await payload.find({
    ...common,
    collection: 'galleries',
    sort,
  })
  return {
    kind,
    galleries: result.docs,
    categories,
    totalDocs: result.totalDocs,
    page: result.page || 1,
    totalPages: result.totalPages,
    hasNextPage: result.hasNextPage,
  }
}
