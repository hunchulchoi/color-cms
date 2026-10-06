import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { cloneQuiz } = await loadTS('src/endpoints/clone-quiz.ts', {
  '../lib/quiz-completion': stub(
    'export async function completeQuiz(){return {slug:"original"}};export async function publicQuizRules(){return globalThis.cloneRules}',
  ),
})
globalThis.cloneRules = [
  {
    id: 1,
    q1OptionKey: 'morning',
    q2Prompt: '다음 선택',
    q2Options: [
      {
        id: 'old-row',
        optionKey: 'choice-1',
        label: '산책',
        resultColor: { id: 5 },
        resultMessage: '포근해요',
      },
    ],
  },
]
globalThis.cloneRules.push({
  ...structuredClone(globalThis.cloneRules[0]),
  id: 2,
  q1OptionKey: 'evening',
})

function request(fail = false) {
  const calls = []
  const source = {
    id: 9,
    title: '기존 퀴즈',
    slug: 'original',
    prompt: '질문',
    options: [
      { id: 'source-row', optionKey: 'morning', label: '아침', image: 7 },
      { optionKey: 'evening', label: '저녁' },
    ],
    _status: 'published',
  }
  const req = {
    user: { id: 1 },
    routeParams: { id: '9' },
    payload: {
      db: {
        async beginTransaction() {
          calls.push('begin')
          return 'tx-1'
        },
        async commitTransaction(id) {
          calls.push(['commit', id])
        },
        async rollbackTransaction(id) {
          calls.push(['rollback', id])
        },
      },
      async findByID(args) {
        assert.equal(args.draft, false)
        assert.equal(args.overrideAccess, false)
        return structuredClone(source)
      },
      async create(args) {
        calls.push(args)
        assert.equal(args.req.transactionID, 'tx-1')
        assert.equal(args.overrideAccess, false)
        if (
          fail &&
          args.collection === 'quiz-rules' &&
          calls.filter((item) => item?.collection === 'quiz-rules').length === 2
        )
          throw new Error('분기 저장 오류')
        return { ...args.data, id: 90 }
      },
    },
  }
  return { req, calls, source }
}
test('question and all branches clone atomically as drafts with fresh slug and stable source keys', async () => {
  const { req, calls, source } = request()
  const response = await cloneQuiz.handler(req)
  assert.equal(response.status, 201)
  const created = calls.filter(
    (item) => typeof item === 'object' && item.collection,
  )
  assert.equal(created.length, 3)
  const question = created[0].data,
    rule = created[1].data
  assert.equal(question._status, 'draft')
  assert.notEqual(question.slug, source.slug)
  assert.equal(question.options[0].optionKey, 'morning')
  assert.equal(question.options[0].id, undefined)
  assert.equal(rule._status, 'draft')
  assert.equal(rule.question, 90)
  assert.equal(rule.q1OptionKey, 'morning')
  assert.equal(rule.q2Options[0].resultColor, 5)
  assert.equal(rule.q2Options[0].id, undefined)
  assert.equal(created[2].data.question, 90)
  assert.equal(created[2].data.q1OptionKey, 'evening')
  assert.equal(source._status, 'published')
  assert.equal(source.slug, 'original')
  assert.deepEqual(calls.at(-1), ['commit', 'tx-1'])
  assert.equal(req.transactionID, undefined)
})
test('clone failure rolls back question and branches together', async () => {
  const { req, calls } = request(true)
  const response = await cloneQuiz.handler(req)
  assert.equal(response.status, 500)
  assert.deepEqual(calls.at(-1), ['rollback', 'tx-1'])
  assert(!calls.some((item) => Array.isArray(item) && item[0] === 'commit'))
  assert.equal(req.transactionID, undefined)
})
test('clone requires authentication, a valid source and transaction support', async () => {
  assert.equal((await cloneQuiz.handler({})).status, 401)
  const { req } = request()
  req.routeParams.id = '../users'
  assert.equal((await cloneQuiz.handler(req)).status, 400)
  const noTransaction = request().req
  noTransaction.payload.db.beginTransaction = async () => null
  assert.equal((await cloneQuiz.handler(noTransaction)).status, 503)
})
