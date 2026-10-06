import 'server-only'
import { cache } from 'react'
import type { Where } from 'payload'
import { cms } from '@/lib/content'
import type {
  HomeCollectionData,
  HomeCollectionSettings,
  HomeComponents,
  HomeType,
} from './home'
import { hydrateHomeSettings as hydrateSettings } from './hydrate-home'
import { featureIDs } from './features'

export function validHomeQuery(s: HomeCollectionSettings): boolean {
  return Boolean(
    s &&
    ['colors', 'posts', 'gallery'].includes(s.kind) &&
    ['auto', 'manual'].includes(s.mode) &&
    ['newest', 'oldest', 'title'].includes(s.sort) &&
    Number.isSafeInteger(s.count) &&
    s.count >= 1 &&
    s.count <= 48 &&
    typeof s.selectedIDs === 'string' &&
    s.selectedIDs.length <= 10000 &&
    /^(?:[1-9]\d*(?:,[1-9]\d*)*)?$/.test(s.selectedIDs) &&
    (!s.selectedIDs ||
      featureIDs(s.selectedIDs).length === s.selectedIDs.split(',').length) &&
    typeof s.category === 'string' &&
    (!s.category ||
      (/^[1-9]\d*$/.test(s.category) &&
        Number.isSafeInteger(Number(s.category)))) &&
    ['show', 'hide'].includes(s.showCounts),
  )
}
const homeCounts = cache(async () => {
  const payload = await cms()
  const [colors, posts, galleries] = await Promise.all([
    payload.count({
      collection: 'dictionary',
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
    }),
    payload.count({
      collection: 'pages',
      overrideAccess: false,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { pageType: { equals: 'post' } },
        ],
      },
    }),
    payload.count({
      collection: 'galleries',
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
    }),
  ])
  return {
    colors: colors.totalDocs,
    posts: posts.totalDocs,
    galleries: galleries.totalDocs,
  }
})
export async function resolveHomeCollection(
  s: HomeCollectionSettings,
): Promise<HomeCollectionData> {
  if (!validHomeQuery(s)) throw new Error('홈 추천 목록 설정을 확인하세요.')
  const payload = await cms()
  const ids = s.mode === 'manual' ? featureIDs(s.selectedIDs) : []
  const where: Where = { and: [{ _status: { equals: 'published' } }] }
  if (s.kind === 'posts') where.and!.push({ pageType: { equals: 'post' } })
  if (s.mode === 'manual')
    where.and!.push({ id: { in: ids.length ? ids : [-1] } })
  if (s.mode === 'auto' && s.category && s.kind !== 'colors')
    where.and!.push({
      [s.kind === 'posts' ? 'postCategory' : 'category']: {
        equals: Number(s.category),
      },
    })
  const collection =
    s.kind === 'colors'
      ? 'dictionary'
      : s.kind === 'posts'
        ? 'pages'
        : 'galleries'
  const title = s.kind === 'colors' ? 'term' : 'title'
  const [result, counts] = await Promise.all([
    payload.find({
      collection,
      overrideAccess: false,
      draft: false,
      depth: 1,
      where,
      limit: s.mode === 'manual' ? Math.max(ids.length, 1) : s.count,
      pagination: false,
      sort: [
        s.sort === 'title'
          ? title
          : s.sort === 'oldest'
            ? 'createdAt'
            : '-createdAt',
        'id',
      ],
    }),
    s.showCounts === 'show'
      ? homeCounts()
      : Promise.resolve({ colors: 0, posts: 0, galleries: 0 }),
  ])
  const docs =
    s.mode === 'manual'
      ? ids
          .flatMap((id) => {
            const doc = result.docs.find((doc) => doc.id === id)
            return doc ? [doc] : []
          })
          .slice(0, s.count)
      : result.docs
  return {
    colors: s.kind === 'colors' ? (docs as HomeCollectionData['colors']) : [],
    posts: s.kind === 'posts' ? (docs as HomeCollectionData['posts']) : [],
    galleries:
      s.kind === 'gallery' ? (docs as HomeCollectionData['galleries']) : [],
    counts,
    missingIDs: ids.filter((id) => !result.docs.some((doc) => doc.id === id)),
  }
}
export async function hydrateHomeSettings<T extends HomeType>(
  type: T,
  settings: HomeComponents[T],
): Promise<HomeComponents[T]> {
  return hydrateSettings(await cms(), type, settings)
}
