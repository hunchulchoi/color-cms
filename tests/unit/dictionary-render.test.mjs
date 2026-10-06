import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
const { DictionarySearch } = await loadTS(
  'src/components/DictionarySearch.tsx',
  {
    'next/navigation':
      'data:text/javascript,export function useRouter(){return {push(){}}}',
  },
)
const initial = {
  docs: [],
  totalDocs: 0,
  page: 3,
  totalPages: 5,
  hasNextPage: true,
}
test('real search component renders CMS labels, recommendations and empty state', () => {
  const html = renderToStaticMarkup(
    React.createElement(DictionarySearch, {
      initial,
      initialQuery: '하늘',
      ui: {
        placeholder: '운영자 검색 안내',
        recommendations: '바다\n햇살',
        emptyTitle: '준비한 색 없음',
        emptyText: '다른 색을 검색하세요',
        allButton: '처음 목록',
        previousLabel: '앞으로',
        nextLabel: '뒤로',
        countLabel: '공개 {count}색',
      },
    }),
  )
  for (const text of [
    '운영자 검색 안내',
    '바다',
    '햇살',
    '준비한 색 없음',
    '다른 색을 검색하세요',
    '처음 목록',
    '앞으로',
    '뒤로',
    '공개 0색',
  ])
    assert(html.includes(text), text)
  assert(!html.includes('ㅅㅎ'))
})
test('revisited pagination keeps the previous-page button enabled', () => {
  const html = renderToStaticMarkup(
    React.createElement(DictionarySearch, { initial, initialQuery: '' }),
  )
  assert(!/<button disabled="">이전<\/button>/.test(html))
})
