import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const { ensureOptionKeys, validateQuizOptions, quizConnectionSummary } =
  await loadTS('src/lib/quiz-authoring.ts')
test('new keys are automatic, distinct and unrelated to editable option labels', () => {
  let n = 0
  const result = ensureOptionKeys(
    [{ label: '아침' }, { label: '저녁' }],
    [],
    () => `choice-${++n}`,
  )
  assert.deepEqual(
    result.map((item) => item.optionKey),
    ['choice-1', 'choice-2'],
  )
  const old = result.map((item, index) => ({ ...item, id: String(index) }))
  const edited = ensureOptionKeys(
    [
      { id: '1', label: '새 저녁' },
      { id: '0', label: '새 아침', optionKey: '' },
    ],
    old,
    () => assert.fail('must preserve keys'),
  )
  assert.deepEqual(
    edited.map((item) => item.optionKey),
    ['choice-2', 'choice-1'],
  )
  assert.throws(
    () => ensureOptionKeys([{ ...old[0], optionKey: 'changed' }], old),
    /유지/,
  )
})
test('existing explicit keys survive seeds, copies and unchanged API updates', () => {
  assert.equal(
    ensureOptionKeys([{ label: '기존 선택', optionKey: 'morning' }])[0]
      .optionKey,
    'morning',
  )
  assert.throws(
    () =>
      ensureOptionKeys([
        { label: '하나', optionKey: 'same' },
        { label: '둘', optionKey: 'same' },
      ]),
    /중복/,
  )
  assert.throws(
    () => ensureOptionKeys([{ label: '하나', optionKey: 'bad/key' }]),
    /선택지/,
  )
})
test('two-stage authoring validates option count, key uniqueness and copy', () => {
  const options = Array.from({ length: 4 }, (_, i) => ({
    optionKey: `key-${i}`,
    label: `선택${i}`,
  }))
  assert.equal(validateQuizOptions(options, 4, 7), true)
  for (const bad of [
    options.slice(0, 3),
    Array(8).fill(options[0]),
    [{ label: '이름만' }],
    null,
  ])
    assert.notEqual(validateQuizOptions(bad, 4, 7), true)
  assert.equal(validateQuizOptions(options.slice(0, 2), 2), true)
})
test('summary names missing, duplicate, unpublished and nonpublic result connections', () => {
  const q = {
    options: [
      { optionKey: 'a', label: '아침' },
      { optionKey: 'b', label: '저녁' },
      { optionKey: 'c', label: '밤' },
    ],
  }
  const rules = [
    {
      id: 1,
      q1OptionKey: 'a',
      _status: 'published',
      q2Options: [
        { resultColor: { _status: 'published' } },
        { resultColor: { _status: 'draft' } },
      ],
    },
    { id: 2, q1OptionKey: 'b', _status: 'draft', q2Options: [] },
    { id: 3, q1OptionKey: 'b', _status: 'published', q2Options: [] },
  ]
  const summary = quizConnectionSummary(q, rules)
  assert.equal(summary[0].label, '아침')
  assert.equal(summary[0].status, 'invalid-result')
  assert.equal(summary[1].status, 'duplicate')
  assert.equal(summary[2].status, 'missing')
  assert.equal(
    quizConnectionSummary({ options: [q.options[1]] }, [rules[1]])[0].status,
    'draft',
  )
})
