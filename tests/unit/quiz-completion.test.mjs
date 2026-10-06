import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const { findCompleteQuiz, listCompleteQuizzes } = await loadTS(
  'src/lib/quiz-completion.ts',
)
const options = Array.from({ length: 4 }, (_, i) => ({
  optionKey: `a-${i}`,
  label: `장면${i}`,
}))
function rules() {
  return options.map((option, i) => ({
    id: i + 1,
    q1OptionKey: option.optionKey,
    _status: 'published',
    q2Prompt: '다음 장면',
    q2Options: [0, 1].map((n) => ({
      optionKey: `b-${n}`,
      label: `느낌${n}`,
      resultMessage: '결과 메시지',
      resultColor: { id: 1, _status: 'published', term: '색' },
    })),
  }))
}
function payload({ invalid = false } = {}) {
  return {
    async find(args) {
      assert.equal(args.overrideAccess, false)
      assert.equal(args.draft, false)
      assert(
        args.where.and.some((item) => item._status?.equals === 'published'),
      )
      if (args.collection === 'quiz-questions') {
        const slug = args.where.and.find((item) => item.slug)?.slug.equals
        const page = args.page || 1
        if (slug)
          return {
            docs: [
              {
                id: 12,
                slug,
                title: '완성 퀴즈',
                prompt: '장면 선택',
                options,
              },
            ],
            hasNextPage: false,
          }
        assert.equal(args.sort, 'createdAt')
        return {
          docs:
            page === 1
              ? Array.from({ length: 11 }, (_, i) => ({
                  id: i + 1,
                  slug: `draft-${i}`,
                  title: '미완성',
                  prompt: '질문',
                  options,
                }))
              : [
                  {
                    id: 12,
                    slug: 'ready',
                    title: '완성 퀴즈',
                    prompt: '장면 선택',
                    options,
                  },
                ],
          hasNextPage: page === 1,
        }
      }
      const id = args.where.and.find((item) => item.question).question.equals
      const result = id === 12 ? rules() : []
      if (invalid) result[0].q2Options[0].resultColor._status = 'draft'
      return { docs: result, hasNextPage: false }
    },
  }
}
test('legacy fallback finds oldest complete quiz beyond first ten without switching to new questions', async () => {
  const quiz = await findCompleteQuiz(payload())
  assert.equal(quiz.slug, 'ready')
})
test('explicit operation selection only resolves a complete published quiz', async () => {
  assert.equal((await findCompleteQuiz(payload(), 'selected')).slug, 'selected')
  assert.equal(
    await findCompleteQuiz(payload({ invalid: true }), 'selected'),
    null,
  )
})
test('admin operation picker lists only complete public quizzes across every page', async () => {
  assert.deepEqual(await listCompleteQuizzes(payload()), [
    { id: 12, slug: 'ready', title: '완성 퀴즈' },
  ])
})
