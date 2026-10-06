import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const {
  DICTIONARY_UI,
  dictionaryUI,
  recommendedTerms,
  dictionaryText,
  screenRequest,
} = await loadTS('src/lib/dictionary-ui.ts')

test('dictionary defaults preserve existing search and detail labels', () => {
  assert.equal(
    DICTIONARY_UI.placeholder,
    '색 이름, 느낌, 초성으로 검색해보세요',
  )
  assert.equal(DICTIONARY_UI.emptyTitle, '아직 기록하지 않은 색이에요.')
  assert.equal(DICTIONARY_UI.returnLabel, '← 다른 색 둘러보기')
  assert.deepEqual(recommendedTerms(DICTIONARY_UI.recommendations), [
    '숲',
    '노을',
    'ㅅㅎ',
    '#D9A38F',
  ])
})
test('published overrides change labels without changing query data', () => {
  const ui = dictionaryUI({
    placeholder: '새 검색 안내',
    emptyTitle: '준비 중',
    recommendations: '하늘\n노을',
  })
  assert.equal(ui.placeholder, '새 검색 안내')
  assert.equal(ui.emptyTitle, '준비 중')
  assert.equal(ui.nextLabel, DICTIONARY_UI.nextLabel)
  assert.equal(
    dictionaryUI({ placeholder: '  ' }).placeholder,
    DICTIONARY_UI.placeholder,
  )
})
test('explicitly empty recommendations hide chips and terms are trimmed/deduplicated', () => {
  assert.deepEqual(recommendedTerms(''), [])
  assert.deepEqual(recommendedTerms(' 숲 \n숲\n#abcdef\n\n노을'), [
    '숲',
    '#abcdef',
    '노을',
  ])
})
test('invalid CMS copy is rejected, including recommendation size', () => {
  assert.throws(() => dictionaryUI({ placeholder: 'x'.repeat(161) }))
  assert.throws(() => dictionaryUI({ emptyTitle: 42 }))
  assert.throws(() =>
    dictionaryUI({
      recommendations: Array.from({ length: 13 }, (_, i) => String(i)).join(
        '\n',
      ),
    }),
  )
  assert.throws(() => dictionaryUI({ recommendations: 'x'.repeat(81) }))
  assert.throws(() => dictionaryUI([]))
})
test('result templates insert only supported tokens as plain text', () => {
  assert.equal(
    dictionaryText('“{query}” 결과 {count}개', {
      query: '<script>',
      count: 12,
    }),
    '“<script>” 결과 12개',
  )
  assert.equal(dictionaryText('{other} {query}', { query: '$&' }), '{other} $&')
})
test('URL query and pagination survive CMS system screen rendering without an artificial page cap', () => {
  assert.deepEqual(screenRequest({ q: 'ㅅㅎ', page: '1201' }), {
    query: 'ㅅㅎ',
    page: 1201,
    category: '',
  })
  assert.equal(screenRequest({ q: '' }).query, '')
  assert.equal(screenRequest({}).query, undefined)
  for (const page of ['0', '-1', '1.5', 'NaN', '9007199254740992'])
    assert.equal(screenRequest({ page }).page, 1)
  assert.equal(screenRequest({ q: 'x'.repeat(100) }).query.length, 80)
})
