import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const {
  listingUI,
  listingText,
  orderedCategories,
  listingCategory,
  orderedPage,
} = await loadTS('src/lib/listing-ui.ts')
test('gallery and story copy defaults and overrides are independently manageable', () => {
  assert.equal(listingUI(undefined, 'PostFeed').searchLabel, '이야기 검색')
  assert.equal(
    listingUI(undefined, 'GalleryFeed').closeLabel,
    '확대 이미지 닫기',
  )
  const copy = listingUI(
    { searchLabel: '운영 검색', emptyTitle: '준비 중', nextLabel: '' },
    'PostFeed',
  )
  assert.equal(copy.searchLabel, '운영 검색')
  assert.equal(copy.nextLabel, '다음')
  assert.throws(() => listingUI({ emptyText: 'a'.repeat(501) }, 'PostFeed'))
  assert.equal(
    listingText('{count}개, {title}', { count: 4, title: '$&' }),
    '4개, $&',
  )
})
test('category ordering prioritizes selected names while retaining all later additions', () => {
  const rows = [
    { id: 1, title: '자연' },
    { id: 2, title: '풍경' },
    { id: 3, title: '새 분류' },
  ]
  assert.deepEqual(
    orderedCategories(rows, '2,1').map((row) => row.id),
    [2, 1, 3],
  )
  assert.equal(listingCategory('자연', rows), '1')
  assert.equal(listingCategory('2', rows), '2')
  assert.equal(listingCategory('없는 분류', rows), '0')
  assert.equal(listingCategory('', rows), '')
})
test('manual selection order survives search filtering and pagination without backfilling', () => {
  const docs = [{ id: 1 }, { id: 2 }, { id: 3 }]
  const result = orderedPage(docs, [3, 99, 1, 2], 2, 2)
  assert.deepEqual(result.docs, [{ id: 2 }])
  assert.equal(result.totalDocs, 3)
  assert.equal(result.totalPages, 2)
  assert.equal(result.hasNextPage, false)
  assert.deepEqual(orderedPage(docs, [], 1, 12).docs, [])
})
