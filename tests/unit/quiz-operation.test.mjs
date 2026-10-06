import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { normalizeVisualData, validatePublishedContent } = await loadTS(
  'src/lib/visual/validate.ts',
  {
    '@/components/FeatureElement': stub('export const FeatureElement=()=>null'),
    './home-config': stub('export const homeComponents=()=>({})'),
    payload: stub(
      'export class ValidationError extends Error{constructor({errors}){super(errors[0].message)}}',
    ),
    '../quiz-completion': stub(
      'export async function findCompleteQuiz(payload,slug){return slug==="ready"?{slug}:null}',
    ),
  },
)
const root = {
  props: {
    pageType: 'system',
    systemKey: 'my-color',
    slug: 'my-color',
    layoutType: 'layout-hero-grid',
  },
}
function screen(quizSlug) {
  return { root, content: [{ type: 'Quiz', props: { id: 'quiz', quizSlug } }] }
}
test('published operating screen requires an explicit quiz but draft editing permits no selection', async () => {
  const draft = await normalizeVisualData(screen(''), { payload: {} })
  assert.throws(() => validatePublishedContent(draft), /퀴즈.*선택/)
})
test('selection validates all branches and public results rather than question existence alone', async () => {
  const req = {
    payload: {
      async count() {
        return { totalDocs: 1 }
      },
    },
  }
  await assert.rejects(
    () => normalizeVisualData(screen('incomplete'), req),
    /완성/,
  )
  assert.equal(
    (await normalizeVisualData(screen('ready'), req)).content[0].props.quizSlug,
    'ready',
  )
})
