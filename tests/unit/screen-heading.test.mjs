import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const { SCREEN_HEADINGS, screenHeading } = await loadTS(
  'src/lib/screen-heading.ts',
)
test('system heading defaults preserve the four functional screen titles', () => {
  assert.equal(SCREEN_HEADINGS.dictionary.headline, '색을 찾는 새로운 방법.')
  assert.equal(SCREEN_HEADINGS.gallery.indexLabel, '03 — GALLERY')
  assert.equal(SCREEN_HEADINGS.stories.eyebrow, 'THE COLOR JOURNAL')
})
test('heading copy is bounded and banners accept image files only', () => {
  assert.throws(() => screenHeading({ headline: 'x'.repeat(201) }))
  assert.throws(() =>
    screenHeading({ image: { id: 1, mimeType: 'video/mp4' } }),
  )
  assert.equal(
    screenHeading({
      headline: '새 제목',
      image: { id: 1, mimeType: 'image/png' },
    }).headline,
    '새 제목',
  )
})
