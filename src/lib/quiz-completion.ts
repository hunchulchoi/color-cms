import type { Payload, PayloadRequest } from 'payload'
import type { QuizQuestion, QuizRule } from '@/payload-types'
import type { QuizModel } from './quiz'
import { validateQuizOptions } from './quiz-authoring'
export async function publicQuizRules(
  payload: Payload,
  question: number,
  req?: PayloadRequest,
) {
  const rules: QuizRule[] = []
  let page = 1
  while (true) {
    const result = await payload.find({
      collection: 'quiz-rules',
      overrideAccess: false,
      draft: false,
      req,
      depth: 1,
      limit: 100,
      page,
      where: {
        and: [
          { question: { equals: question } },
          { _status: { equals: 'published' } },
        ],
      },
    })
    rules.push(...result.docs)
    if (!result.hasNextPage) return rules
    page++
  }
}
export async function completeQuiz(
  payload: Payload,
  question: QuizQuestion,
  req?: PayloadRequest,
  sourceRules?: QuizRule[],
): Promise<QuizModel | null> {
  if (validateQuizOptions(question.options, 4, 7) !== true) return null
  const rules =
    sourceRules || (await publicQuizRules(payload, question.id, req))
  const options: QuizModel['options'] = []
  for (const option of question.options) {
    const matches = rules.filter(
      (rule) => rule.q1OptionKey === option.optionKey,
    )
    if (matches.length !== 1) return null
    const rule = matches[0]
    if (
      validateQuizOptions(rule.q2Options, 2) !== true ||
      !rule.q2Prompt?.trim()
    )
      return null
    const results: QuizModel['options'][number]['q2Options'] = []
    for (const result of rule.q2Options) {
      if (
        !result.resultColor ||
        typeof result.resultColor !== 'object' ||
        result.resultColor._status !== 'published' ||
        !result.resultMessage?.trim()
      )
        return null
      results.push({ ...result, resultColor: result.resultColor })
    }
    options.push({
      optionKey: option.optionKey,
      label: option.label,
      q2Prompt: rule.q2Prompt,
      q2Options: results,
    })
  }
  return {
    slug: question.slug,
    title: question.title,
    prompt: question.prompt,
    options,
  }
}
async function* completedQuizzes(
  payload: Payload,
  slug?: string,
  req?: PayloadRequest,
) {
  let page = 1
  while (true) {
    const result = await payload.find({
      collection: 'quiz-questions',
      overrideAccess: false,
      draft: false,
      req,
      depth: 0,
      limit: slug ? 1 : 100,
      page,
      sort: 'createdAt',
      where: {
        and: [
          { _status: { equals: 'published' } },
          ...(slug ? [{ slug: { equals: slug } }] : []),
        ],
      },
    })
    for (const question of result.docs) {
      const quiz = await completeQuiz(payload, question, req)
      if (quiz) yield { question, quiz }
    }
    if (slug || !result.hasNextPage) return
    page++
  }
}
export async function findCompleteQuiz(
  payload: Payload,
  slug?: string,
  req?: PayloadRequest,
) {
  for await (const { quiz } of completedQuizzes(payload, slug, req)) return quiz
  return null
}
export async function listCompleteQuizzes(
  payload: Payload,
  req?: PayloadRequest,
) {
  const quizzes: { id: number; slug: string; title: string }[] = []
  for await (const { question } of completedQuizzes(payload, undefined, req))
    quizzes.push({
      id: question.id,
      slug: question.slug,
      title: question.title,
    })
  return quizzes
}
