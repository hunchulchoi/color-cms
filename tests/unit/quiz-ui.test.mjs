import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const { QUIZ_UI, quizUI, quizText, quizResultCopy } =
  await loadTS('src/lib/quiz-ui.ts')
test('quiz UI defaults preserve the existing introduction and result copy', () => {
  assert.equal(quizUI().introTitle, '지금의 당신은,\n어떤 색인가요?')
  assert.equal(quizUI().startLabel, '나의 컬러 찾기')
  assert.equal(quizUI().resultTitle, '지금의 당신을 닮은 색.')
  assert.equal(quizUI().copiedText, '결과 링크를 복사했습니다.')
})
test('quiz overrides are trimmed, bounded, plain text and default required blanks', () => {
  const ui = quizUI({
    introTitle: ' 운영자 제목 ',
    startLabel: '',
    calculatingTitle: '분석 중',
    unknown: '무시',
  })
  assert.equal(ui.introTitle, '운영자 제목')
  assert.equal(ui.startLabel, QUIZ_UI.startLabel)
  assert.equal(ui.calculatingTitle, '분석 중')
  assert(!('unknown' in ui))
  for (const input of [
    { startLabel: 9 },
    { introTitle: 'a'.repeat(201) },
    { introDescription: 'a'.repeat(501) },
    [],
  ])
    assert.throws(() => quizUI(input))
  assert.equal(
    quizText('{color}: {message}', {
      color: '$&',
      message: '<script>x</script>',
    }),
    '$&: <script>x</script>',
  )
})
test('result body, metadata and share card use the same result presentation', () => {
  const ui = quizUI({
    resultMetaTitle: '오늘의 색 {color}',
    resultDescription: '{message}\n코드 {hex}',
  })
  const copy = quizResultCopy(
    ui,
    { term: '햇살', colorCode: { hex: '#FFEEDD' } },
    '포근해요',
  )
  assert.deepEqual(copy, {
    title: '오늘의 색 햇살',
    message: '포근해요\n코드 #FFEEDD',
  })
})
