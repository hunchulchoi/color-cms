import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { normalizeVisualData } = await loadTS('src/lib/visual/validate.ts', {
  '@/components/FeatureElement': stub('export const FeatureElement=()=>null'),
  './home-config': stub('export const homeComponents=()=>({})'),
  payload: stub(
    'export class ValidationError extends Error{constructor({errors}){super(errors[0].message)}}',
  ),
})
const root = {
  props: {
    pageType: 'system',
    systemKey: 'gallery',
    slug: 'gallery',
    layoutType: 'layout-hero-grid',
  },
}
const req = {
  payload: {
    async count({ collection }) {
      return { totalDocs: collection === 'galleries' ? 3 : 2 }
    },
  },
}
function data(props) {
  return {
    root,
    content: [{ type: 'GalleryFeed', props: { id: 'gallery', ...props } }],
  }
}
test('CMS saves listing copy, selected ordering, page size and category ordering', async () => {
  const result = await normalizeVisualData(
    data({
      listingUI: { searchLabel: '운영 검색' },
      sort: 'selected',
      selectedIDs: '3,1,2',
      pageSize: 2,
      categoryOrder: '2,1',
    }),
    req,
  )
  assert.equal(result.content[0].props.listingUI.searchLabel, '운영 검색')
  assert.equal(result.content[0].props.categoryOrder, '2,1')
  assert.equal(result.content[0].props.sort, 'selected')
})
test('CMS rejects malformed/duplicate category order and oversized listing copy', async () => {
  for (const props of [
    { categoryOrder: '1,1' },
    { categoryOrder: 'bad' },
    { listingUI: { emptyText: 'a'.repeat(501) } },
  ])
    await assert.rejects(() => normalizeVisualData(data(props), req))
})
