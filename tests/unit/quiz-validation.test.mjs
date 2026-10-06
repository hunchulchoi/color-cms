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
    systemKey: 'my-color',
    slug: 'my-color',
    layoutType: 'layout-hero-grid',
  },
}
function data(props) {
  return { root, content: [{ type: 'Quiz', props: { id: 'quiz', ...props } }] }
}
test('CMS validates quiz copy and resolves intro/calculating/result/share image IDs', async () => {
  const req = {
    payload: {
      async findByID({ id }) {
        return { id, url: `/media/${id}.png`, mimeType: 'image/png' }
      },
    },
  }
  const result = await normalizeVisualData(
    data({
      quizUI: { startLabel: '시작' },
      quizIntroImage: 1,
      quizCalculatingImage: 2,
      quizResultImage: 3,
      quizShareImage: 4,
    }),
    req,
  )
  assert.equal(result.content[0].props.quizUI.startLabel, '시작')
  for (const key of [
    'quizIntroImage',
    'quizCalculatingImage',
    'quizResultImage',
    'quizShareImage',
  ])
    assert(result.content[0].props[key].url)
})
test('CMS rejects invalid copy and video quiz artwork', async () => {
  await assert.rejects(() =>
    normalizeVisualData(data({ quizUI: { introTitle: 'a'.repeat(201) } }), {
      payload: {},
    }),
  )
  await assert.rejects(
    () =>
      normalizeVisualData(data({ quizIntroImage: 1 }), {
        payload: {
          async findByID() {
            return { id: 1, mimeType: 'video/mp4' }
          },
        },
      }),
    /이미지/,
  )
})
