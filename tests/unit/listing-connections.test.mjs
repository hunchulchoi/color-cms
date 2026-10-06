import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
for (const kind of ['gallery', 'stories'])
  test(`${kind} CMS screen receives URL query, category and page`, async () => {
    const { default: page } = await loadTS(
      `src/app/(frontend)/${kind}/page.tsx`,
      {
        '@/lib/content': stub(
          'export async function findSystemPage(){return {visualContent:{content:[]}}};export const cms=()=>({});export const findPostCategories=()=>[]',
        ),
        '@/components/SystemScreen': stub('export const SystemScreen=()=>null'),
        '@/components/FeatureServer': stub(
          'export const FeatureServer=()=>null',
        ),
        '@/lib/site': stub('export const systemMetadata=()=>({})'),
      },
    )
    const element = await page({
      searchParams: Promise.resolve({ q: '그림자', category: '2', page: '3' }),
    })
    assert.deepEqual(element.props.request, {
      query: '그림자',
      category: '2',
      page: 3,
    })
  })
test('manual feature selection preserves selected order after category and query filtering', async () => {
  globalThis.listingPayload = {
    async find(args) {
      globalThis.listingFinds.push(args)
      if (args.collection === 'gallery-categories')
        return {
          docs: [
            { id: 1, title: '자연' },
            { id: 2, title: '도시' },
          ],
          hasNextPage: false,
        }
      return {
        docs: [{ id: 1 }, { id: 2 }, { id: 3 }],
        totalDocs: 3,
        page: 1,
        totalPages: 1,
        hasNextPage: false,
      }
    },
  }
  globalThis.listingFinds = []
  const { resolveFeature } = await loadTS('src/lib/visual/resolve-feature.ts', {
    'server-only': stub(''),
    '@/lib/content': stub(
      'export const cms=async()=>globalThis.listingPayload;export const findColors=()=>{};export const findQuiz=()=>{};export const findPostCategories=async()=>[]',
    ),
  })
  const data = await resolveFeature(
    'GalleryFeed',
    {
      sort: 'selected',
      selectedIDs: '3,1,2',
      pageSize: 2,
      query: '',
      categoryOrder: '2,1',
    },
    2,
    '',
    '자연',
  )
  assert.deepEqual(data.galleries, [{ id: 2 }])
  assert.equal(data.page, 2)
  assert.deepEqual(
    data.categories.map((row) => row.id),
    [2, 1],
  )
  assert.equal(data.category, '1')
  const query = globalThis.listingFinds.find(
    (args) => args.collection === 'galleries',
  )
  assert(query.where.and.some((item) => item.category?.equals === 1))
  assert.equal(query.draft, false)
})
