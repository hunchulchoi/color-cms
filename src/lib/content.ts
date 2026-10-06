import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { findCompleteQuiz } from './quiz-completion'
import type { SystemPageKey } from './page-model'
export { mediaObject, mediaSrc } from './media'
import { normalizeSearch } from './color'
export const cms = cache(() => getPayload({ config }))
export const findSystemPage = cache(async (key: SystemPageKey) => {
  const payload = await cms()
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    depth: 1,
    limit: 1,
    where: {
      and: [
        { pageType: { equals: 'system' } },
        { systemKey: { equals: key } },
        { _status: { equals: 'published' } },
      ],
    },
  })
  return result.docs[0] || null
})
export async function findPostCategories() {
  const payload = await cms()
  const categories: { id: number; title: string }[] = []
  let page = 1
  while (true) {
    const result = await payload.find({
      collection: 'post-categories',
      overrideAccess: false,
      limit: 100,
      page,
      depth: 0,
      sort: 'title',
    })
    categories.push(...result.docs.map(({ id, title }) => ({ id, title })))
    if (!result.hasNextPage) return categories
    page++
  }
}
export async function findColors(query = '', page = 1) {
  const payload = await cms()
  const result = await payload.find({
    collection: 'dictionary',
    overrideAccess: false,
    depth: 1,
    sort: 'term',
    limit: 24,
    page,
    where: query.trim()
      ? { searchText: { contains: normalizeSearch(query) } }
      : undefined,
  })
  return {
    docs: result.docs,
    totalDocs: result.totalDocs,
    page: result.page || 1,
    totalPages: result.totalPages,
    hasNextPage: result.hasNextPage,
  }
}
export async function findColor(slug: string) {
  const payload = await cms()
  const result = await payload.find({
    collection: 'dictionary',
    overrideAccess: false,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return result.docs[0] || null
}
export async function findQuiz(slug?: string) {
  return findCompleteQuiz(await cms(), slug)
}
export async function findQuizResult(slug: string, q1: string, q2: string) {
  const quiz = await findQuiz(slug)
  const result = quiz?.options
    .find((option) => option.optionKey === q1)
    ?.q2Options.find((option) => option.optionKey === q2)
  return result ? { quiz: quiz!, ...result } : null
}
