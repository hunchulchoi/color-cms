import test from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { shareImage } = await loadTS('src/lib/share-image.tsx', {
  'next/og': stub(
    'export class ImageResponse {constructor(element,options){this.element=element;this.options=options}}',
  ),
  'node:fs/promises': stub(
    'export async function readFile(){return new Uint8Array([1,2,3])}',
  ),
})
test('share image prints resolved color, title, message and HEX with a bundled Korean font', async () => {
  const response = await shareImage({
    hex: '#FFEEDD',
    term: '햇살',
    title: '오늘의 색 햇살 | 색의 기록',
    message: '포근한 장면입니다.',
    image: null,
  })
  const html = renderToStaticMarkup(response.element)
  for (const text of [
    '#FFEEDD',
    '햇살',
    '오늘의 색 햇살',
    '포근한 장면입니다.',
  ])
    assert(html.includes(text), text)
  assert.equal(response.options.width, 1200)
  assert.equal(response.options.height, 630)
  assert(response.options.fonts[0].data)
})
