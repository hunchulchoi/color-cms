import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { QuizQuestions, QuizRules } = await loadTS('src/collections/Quiz.ts', {
  payload: stub('export class APIError extends Error{}'),
  '../hooks/revalidate-content': stub(
    'export const revalidateContentAfterChange=()=>{};export const revalidateContentAfterDelete=()=>{}',
  ),
})
test('question and rule validation automatically fill and preserve option keys', async () => {
  const q = {
    options: Array.from({ length: 4 }, (_, i) => ({
      id: String(i),
      label: `선택${i}`,
    })),
  }
  await QuizQuestions.hooks.beforeValidate[0]({ data: q })
  assert(q.options.every((item) => item.optionKey))
  const old = structuredClone(q)
  q.options[0].optionKey = ''
  q.options[0].label = '변경한 문구'
  await QuizQuestions.hooks.beforeValidate[0]({ data: q, originalDoc: old })
  assert.equal(q.options[0].optionKey, old.options[0].optionKey)
  const rule = {
    question: 9,
    q1OptionKey: 'morning',
    q2Options: [{ label: '첫 결과' }, { label: '다른 결과' }],
  }
  await QuizRules.hooks.beforeValidate[0]({ data: rule })
  assert.equal(rule.branchKey, '9:morning')
  assert(rule.q2Options.every((item) => item.optionKey))
})
test('operators choose the first option by name and cannot edit generated keys', () => {
  const options = QuizQuestions.fields.find((field) => field.name === 'options')
  assert.equal(
    options.fields.find((field) => field.name === 'optionKey').admin.hidden,
    true,
  )
  const keyField = options.fields.find((field) => field.name === 'optionKey')
  assert.equal(typeof keyField.defaultValue, 'function')
  assert.notEqual(keyField.defaultValue(), keyField.defaultValue())
  const firstOption = QuizRules.fields.find(
    (field) => field.name === 'q1OptionKey',
  )
  assert.equal(firstOption.label, '첫 번째 선택지')
  assert(firstOption.admin.components.Field.includes('QuizFirstOptionField'))
  assert(
    QuizQuestions.fields.some(
      (field) => field.name === 'connections' && field.type === 'ui',
    ),
  )
})
test('publish still rejects unpublished questions and result colors', async () => {
  const hook = QuizRules.hooks.beforeChange[0]
  await assert.rejects(
    () =>
      hook({
        data: { question: 9, q1OptionKey: 'morning', _status: 'published' },
        req: {
          payload: {
            async findByID() {
              return { _status: 'draft', options: [] }
            },
          },
        },
      }),
    /발행|공개/,
  )
  await assert.rejects(
    () =>
      hook({
        data: {
          question: 9,
          q1OptionKey: 'morning',
          _status: 'published',
          q2Options: [{ resultColor: 1 }],
        },
        req: {
          payload: {
            async findByID({ collection }) {
              return collection === 'quiz-questions'
                ? { _status: 'published', options: [{ optionKey: 'morning' }] }
                : { _status: 'draft' }
            },
          },
        },
      }),
    /결과 컬러/,
  )
})
