import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const { loadQuizBranches, questionID } = await loadTS(
  'src/lib/quiz-admin-data.ts',
)
test('admin question IDs accept relationship values and reject unsafe identifiers', () => {
  for (const [value, expected] of [
    [5, 5],
    ['5', '5'],
    [{ id: 5 }, 5],
    [{ value: '5' }, '5'],
    [0, undefined],
    ['../users', undefined],
    ['9007199254740992', undefined],
  ])
    assert.equal(questionID(value), expected)
})
test('branch loading reads all pages and uses draft editing data with populated results', async () => {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url) => {
    calls.push(url)
    const page = new URL(url, 'http://local').searchParams.get('page')
    return Response.json({
      docs: [{ id: Number(page) }],
      hasNextPage: page === '1',
    })
  }
  try {
    const rows = await loadQuizBranches(9, new AbortController().signal)
    assert.deepEqual(
      rows.map((row) => row.id),
      [1, 2],
    )
    assert.equal(calls.length, 2)
    const params = new URL(calls[0], 'http://local').searchParams
    assert.equal(params.get('draft'), 'true')
    assert.equal(params.get('depth'), '1')
    assert.equal(params.get('where[question][equals]'), '9')
  } finally {
    globalThis.fetch = original
  }
})
