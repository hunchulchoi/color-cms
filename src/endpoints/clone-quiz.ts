import type { Endpoint } from 'payload'
import { completeQuiz, publicQuizRules } from '../lib/quiz-completion'
export const cloneQuiz: Endpoint = {
  path: '/:id/clone',
  method: 'post',
  async handler(req) {
    if (!req.user)
      return Response.json(
        { error: '관리자 로그인이 필요합니다.' },
        { status: 401 },
      )
    const sourceID = Number(req.routeParams?.id)
    if (!Number.isSafeInteger(sourceID) || sourceID < 1)
      return Response.json(
        { error: '복제할 퀴즈를 선택하세요.' },
        { status: 400 },
      )
    const previousTransaction = req.transactionID
    if (previousTransaction)
      return Response.json(
        { error: '진행 중인 저장이 끝난 뒤 다시 복제하세요.' },
        { status: 409 },
      )
    const transactionID = await req.payload.db.beginTransaction()
    if (!transactionID)
      return Response.json(
        { error: '안전한 복제를 위한 DB 트랜잭션을 시작하지 못했습니다.' },
        { status: 503 },
      )
    req.transactionID = transactionID
    try {
      const source = await req.payload.findByID({
        collection: 'quiz-questions',
        id: sourceID,
        draft: false,
        depth: 0,
        overrideAccess: false,
        req,
      })
      const rules = await publicQuizRules(req.payload, sourceID, req)
      if (
        source._status !== 'published' ||
        !(await completeQuiz(req.payload, source, req, rules))
      ) {
        await req.payload.db.rollbackTransaction(transactionID)
        return Response.json(
          { error: '모든 분기와 결과가 발행된 완성 퀴즈를 복제하세요.' },
          { status: 400 },
        )
      }
      const question = await req.payload.create({
        collection: 'quiz-questions',
        req,
        draft: true,
        overrideAccess: false,
        data: {
          title: `${source.title} (복사본)`,
          slug: `${source.slug}-copy-${crypto.randomUUID().slice(0, 8)}`,
          prompt: source.prompt,
          options: source.options.map((item) => ({
            optionKey: item.optionKey,
            label: item.label,
            image: typeof item.image === 'object' ? item.image?.id : item.image,
          })),
          _status: 'draft',
        },
      })
      let count = 0
      for (const rule of rules) {
        if (
          !source.options.some(
            (option) => option.optionKey === rule.q1OptionKey,
          )
        )
          continue
        await req.payload.create({
          collection: 'quiz-rules',
          req,
          draft: true,
          overrideAccess: false,
          data: {
            question: question.id,
            q1OptionKey: rule.q1OptionKey,
            q2Prompt: rule.q2Prompt,
            q2Options: rule.q2Options.map((item) => ({
              optionKey: item.optionKey,
              label: item.label,
              resultColor:
                typeof item.resultColor === 'object'
                  ? item.resultColor.id
                  : item.resultColor,
              resultMessage: item.resultMessage,
            })),
            _status: 'draft',
          },
        })
        count++
      }
      await req.payload.db.commitTransaction(transactionID)
      return Response.json(
        {
          id: question.id,
          slug: question.slug,
          branches: count,
          status: 'draft',
        },
        { status: 201 },
      )
    } catch {
      await req.payload.db.rollbackTransaction(transactionID)
      return Response.json(
        {
          error:
            '퀴즈 복제를 완료하지 못했습니다. 생성 중인 질문과 분기를 되돌렸습니다.',
        },
        { status: 500 },
      )
    } finally {
      req.transactionID = previousTransaction
    }
  },
}
