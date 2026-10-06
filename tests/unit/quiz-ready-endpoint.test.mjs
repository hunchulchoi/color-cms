import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { readyQuizzes } = await loadTS('src/endpoints/ready-quizzes.ts', {
  '../lib/quiz-completion': stub(
    'export async function listCompleteQuizzes(){return [{id:1,slug:"ready",title:"공개 운영 퀴즈"}]}',
  ),
})
test('ready quiz picker endpoint is authenticated and returns only completion results', async () => {
  assert.equal((await readyQuizzes.handler({})).status, 401)
  const response = await readyQuizzes.handler({ user: { id: 1 }, payload: {} })
  assert.deepEqual(await response.json(), {
    docs: [{ id: 1, slug: 'ready', title: '공개 운영 퀴즈' }],
  })
})
