import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { normalizeVisualData } = await loadTS('src/lib/visual/validate.ts', {
  '@/components/FeatureElement': stub('export const FeatureElement=()=>null'),
  './home-config': stub('export const homeComponents=()=>({})'),
  payload: stub(
    'export class ValidationError extends Error {constructor({errors}){super(errors[0].message)}}',
  ),
})
const root = {
  props: {
    pageType: 'system',
    systemKey: 'dictionary',
    slug: 'dictionary',
    layoutType: 'layout-hero-grid',
  },
}
test('CMS save validates nested dictionary UI rather than rejecting its object', async () => {
  const data = await normalizeVisualData(
    {
      root,
      content: [
        {
          type: 'ColorSearch',
          props: {
            id: 'search',
            dictionaryUI: { placeholder: '검색 안내', recommendations: '' },
          },
        },
      ],
    },
    { payload: {} },
  )
  assert.equal(data.content[0].props.dictionaryUI.placeholder, '검색 안내')
  assert.equal(data.content[0].props.dictionaryUI.recommendations, '')
})
test('CMS rejects oversized dictionary UI and misplaced screen headings', async () => {
  await assert.rejects(() =>
    normalizeVisualData(
      {
        root,
        content: [
          {
            type: 'ColorSearch',
            props: {
              id: 'search',
              dictionaryUI: { placeholder: 'a'.repeat(161) },
            },
          },
        ],
      },
      { payload: {} },
    ),
  )
  await assert.rejects(
    () =>
      normalizeVisualData(
        {
          root: {
            props: {
              pageType: 'page',
              slug: 'about',
              layoutType: 'layout-hero-grid',
            },
          },
          content: [{ type: 'ScreenHeading', props: { id: 'heading' } }],
        },
        { payload: {} },
      ),
    /기능 화면/,
  )
})
