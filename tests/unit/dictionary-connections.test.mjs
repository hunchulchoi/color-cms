import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (source) =>
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
globalThis.dictionaryCalls = []
const content =
  stub(`export async function findSystemPage(key){globalThis.dictionaryCalls.push(key);return globalThis.dictionaryScreen}
export async function findColors(q,page){globalThis.dictionaryCalls.push([q,page]);return {docs:[],totalDocs:0,page,totalPages:0,hasNextPage:false}}`)
test('published CMS dictionary receives URL search and pagination', async () => {
  globalThis.dictionaryScreen = { visualContent: { content: [] } }
  const { default: page } = await loadTS(
    'src/app/(frontend)/dictionary/page.tsx',
    {
      '@/lib/content': content,
      '@/components/SystemScreen': stub('export const SystemScreen=()=>null'),
      '@/components/DictionarySearch': stub(
        'export const DictionarySearch=()=>null',
      ),
      '@/lib/site': stub('export const systemMetadata=()=>({})'),
    },
  )
  const element = await page({
    searchParams: Promise.resolve({ q: '하늘', page: '3' }),
  })
  assert.deepEqual(element.props.request, {
    query: '하늘',
    page: 3,
    category: '',
  })
})
test('feature server uses URL overrides and keeps explicitly cleared query empty', async () => {
  const { FeatureServer } = await loadTS('src/components/FeatureServer.tsx', {
    '@/lib/visual/resolve-feature': stub(
      'export async function resolveFeature(...args){globalThis.featureArgs=args;return {kind:args[0],page:args[2]}}',
    ),
    './FeatureElement': stub('export const FeatureElement=()=>null'),
  })
  const settings = { query: '운영자 기본어' }
  const request = { query: '', page: 3, category: '' }
  const element = await FeatureServer({
    kind: 'ColorSearch',
    settings,
    request,
  })
  assert.equal(globalThis.featureArgs[1].query, '')
  assert.equal(globalThis.featureArgs[2], 3)
  assert.deepEqual(element.props.request, request)
})
test('search API accepts safe pages beyond 1000 and rejects malformed pages', async () => {
  const { GET } = await loadTS(
    'src/app/(frontend)/api/dictionary/search/route.ts',
    {
      '@/lib/content': content,
      'next/server': stub('export const NextResponse=Response'),
    },
  )
  assert.equal(
    (await GET(new Request('http://local/api/dictionary/search?page=1201')))
      .status,
    200,
  )
  for (const page of ['0', '-1', '1.5', 'NaN', '9007199254740992'])
    assert.equal(
      (
        await GET(
          new Request(`http://local/api/dictionary/search?page=${page}`),
        )
      ).status,
      400,
    )
})
test('detail UI uses published dictionary settings and falls back when missing', async () => {
  const { findDictionaryUI } = await loadTS('src/lib/dictionary-settings.ts', {
    '@/lib/content': content,
  })
  globalThis.dictionaryScreen = {
    visualContent: {
      content: [
        {
          type: 'ColorSearch',
          props: {
            dictionaryUI: {
              detailEyebrow: '운영자 안내',
              returnLabel: '사전으로',
            },
          },
        },
      ],
    },
  }
  assert.equal((await findDictionaryUI()).detailEyebrow, '운영자 안내')
  assert.equal((await findDictionaryUI()).returnLabel, '사전으로')
  globalThis.dictionaryScreen = {
    visualContent: {
      content: [
        {
          type: 'Columns',
          props: {
            left: globalThis.dictionaryScreen.visualContent.content,
            right: [],
          },
        },
      ],
    },
  }
  assert.equal((await findDictionaryUI()).detailEyebrow, '운영자 안내')
  globalThis.dictionaryScreen = null
  assert.equal(
    (await findDictionaryUI()).detailEyebrow,
    'A STORY IN EVERY SHADE',
  )
})
