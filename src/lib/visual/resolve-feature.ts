import 'server-only'
import { cms, findColors, findPostCategories, findQuiz } from '@/lib/content'
import { normalizeSearch } from '@/lib/color'
import { orderedCategories, listingCategory, orderedPage } from '../listing-ui'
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
  query?: string,
  category = '',
): Promise<FeatureData> {
  if (kind === 'ColorSearch') {
    const result = await findColors(query ?? settings.query, page)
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
  const textQuery = query ?? settings.query
  const manual = settings.sort === 'selected'
  if (manual && !ids.length) where.and!.push({ id: { equals: 0 } })
  const common = {
    overrideAccess: false,
    depth: 1,
    draft: false,
    pagination: !manual,
    page: manual ? 1 : page,
    limit: manual ? Math.max(1, ids.length) : settings.pageSize,
    where,
  }
  const sort =
    settings.sort === 'newest'
      ? '-createdAt'
      : settings.sort === 'oldest'
        ? 'createdAt'
        : settings.sort === 'selected'
          ? 'id'
          : 'title'
  if (kind === 'ColorList') {
    if (textQuery)
      where.and!.push({ searchText: { contains: normalizeSearch(textQuery) } })
    const raw = await payload.find({
      ...common,
      collection: 'dictionary',
      sort: settings.sort === 'title' ? 'term' : sort,
    })
    const result = manual
      ? orderedPage(raw.docs, ids, page, settings.pageSize)
      : raw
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
    const categories = orderedCategories(
      await findPostCategories(),
      settings.categoryOrder || '',
    )
    const activeCategory = listingCategory(category, categories)
    where.and!.push({ pageType: { equals: 'post' } })
    if (textQuery)
      where.and!.push({ searchText: { contains: normalizeSearch(textQuery) } })
    if (activeCategory)
      where.and!.push({ postCategory: { equals: Number(activeCategory) } })
    const raw = await payload.find({ ...common, collection: 'pages', sort })
    const result = manual
      ? orderedPage(raw.docs, ids, page, settings.pageSize)
      : raw
    return {
      kind,
      posts: result.docs,
      categories,
      category: activeCategory,
      totalDocs: result.totalDocs,
      page: result.page || 1,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
    }
  }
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
  const ordered = orderedCategories(categories, settings.categoryOrder || '')
  const activeCategory = listingCategory(category, ordered)
  if (activeCategory)
    where.and!.push({ category: { equals: Number(activeCategory) } })
  if (textQuery) where.and!.push({ title: { contains: textQuery } })
  const raw = await payload.find({
    ...common,
    collection: 'galleries',
    sort,
  })
  const result = manual
    ? orderedPage(raw.docs, ids, page, settings.pageSize)
    : raw
  return {
    kind,
    galleries: result.docs,
    categories: ordered,
    category: activeCategory,
    totalDocs: result.totalDocs,
    page: result.page || 1,
    totalPages: result.totalPages,
    hasNextPage: result.hasNextPage,
  }
}
