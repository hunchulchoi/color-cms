import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (source) =>
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
const { FeatureServer } = await loadTS('src/components/FeatureServer.tsx', {
  '@/lib/visual/resolve-feature': stub(
    'export async function resolveFeature(...args){globalThis.boundarySettings=args[1];return {kind:args[0],page:1}}',
  ),
  './FeatureElement': stub('export const FeatureElement=()=>null'),
})
test('published Puck feature passes only saved settings across the client boundary', async () => {
  for (const kind of [
    'ColorSearch',
    'ColorList',
    'Quiz',
    'GalleryFeed',
    'PostFeed',
  ]) {
    const settings = {
      title: '운영 문구',
      query: '기본어',
      pageSize: 12,
      sort: 'newest',
      selectedIDs: '',
      quizSlug: 'test-quiz',
      dictionaryUI: { searchLabel: '검색 이름' },
      quizUI: { introTitle: '퀴즈 제목' },
      listingUI: { emptyTitle: '빈 목록' },
      categoryOrder: '2,1',
      quizShareImage: { id: 1, url: '/test.png' },
      puck: { renderDropZone() {}, dragRef() {}, metadata: {} },
    }
    const result = await FeatureServer({
      kind,
      settings,
      request: { query: '', page: 3, category: '2' },
    })
    assert.doesNotThrow(() => structuredClone(result.props.settings))
    assert.equal(Object.hasOwn(result.props.settings, 'puck'), false)
    assert.equal(result.props.settings.query, '')
    for (const name of [
      'title',
      'dictionaryUI',
      'quizUI',
      'listingUI',
      'categoryOrder',
      'quizShareImage',
    ])
      assert.deepEqual(result.props.settings[name], settings[name])
    assert.equal(Object.hasOwn(globalThis.boundarySettings, 'puck'), false)
    assert.equal(
      typeof settings.puck.dragRef,
      'function',
      'Do not mutate editor settings',
    )
    assert.equal(settings.query, '기본어')
  }
})
