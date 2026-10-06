import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { FeatureElement } = await loadTS('src/components/FeatureElement.tsx', {
  'next/navigation': stub('export const useRouter=()=>({push(){}})'),
})
test('listing uses CMS search, empty and page labels and preserves initial page and category', () => {
  const html = renderToStaticMarkup(
    React.createElement(FeatureElement, {
      kind: 'PostFeed',
      settings: {
        query: '그림자',
        pageSize: 12,
        sort: 'newest',
        selectedIDs: '',
        quizSlug: '',
        listingUI: {
          searchLabel: '운영 이야기 검색',
          placeholder: '운영 입력 안내',
          searchButton: '찾기',
          allLabel: '모든 분류',
          emptyTitle: '검색 결과 없음',
          emptyText: '다른 검색 안내',
          previousLabel: '앞 기록',
          nextLabel: '뒤 기록',
          countLabel: '총 {count}기록',
        },
      },
      initial: {
        kind: 'PostFeed',
        posts: [],
        categories: [{ id: 2, title: '분류2' }],
        category: '2',
        totalDocs: 0,
        page: 3,
        totalPages: 4,
        hasNextPage: true,
      },
      request: { query: '그림자', page: 3, category: '2' },
    }),
  )
  for (const text of [
    '운영 이야기 검색',
    '운영 입력 안내',
    '찾기',
    '모든 분류',
    '검색 결과 없음',
    '다른 검색 안내',
    '앞 기록',
    '뒤 기록',
    '총 0기록',
    'value="그림자"',
  ])
    assert(html.includes(text), text)
  assert(/aria-pressed="true">분류2/.test(html))
  assert(!/<button disabled="">앞 기록/.test(html))
})
test('gallery expansion controls receive managed accessible labels', async () => {
  const { GalleryExperience } = await loadTS(
    'src/components/GalleryExperience.tsx',
  )
  const html = renderToStaticMarkup(
    React.createElement(GalleryExperience, {
      galleries: [],
      categories: [],
      ui: {
        closeLabel: '창 닫기',
        dialogLabel: '운영 사진 확대',
        emptyTitle: '장면 없음',
        emptyText: '사진을 준비해요',
      },
    }),
  )
  for (const text of [
    '창 닫기',
    '운영 사진 확대',
    '장면 없음',
    '사진을 준비해요',
  ])
    assert(html.includes(text), text)
})
test('out-of-range bookmarks show empty guidance and a way to go back even after the list shrinks', () => {
  const html = renderToStaticMarkup(
    React.createElement(FeatureElement, {
      kind: 'PostFeed',
      settings: {
        query: '',
        pageSize: 12,
        sort: 'newest',
        selectedIDs: '',
        quizSlug: '',
        listingUI: { emptyTitle: '돌아가서 검색하세요' },
      },
      initial: {
        kind: 'PostFeed',
        posts: [],
        totalDocs: 4,
        page: 3,
        totalPages: 1,
        hasNextPage: false,
      },
    }),
  )
  assert(html.includes('돌아가서 검색하세요'))
  assert(html.includes('pagination'))
  assert(!/<button disabled="">이전/.test(html))
})
