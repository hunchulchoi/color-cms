import type { Endpoint } from 'payload'
import { listCompleteQuizzes } from '../lib/quiz-completion'
export const readyQuizzes: Endpoint = {
  path: '/ready',
  method: 'get',
  async handler(req) {
    if (!req.user)
      return Response.json(
        { error: '관리자 로그인이 필요합니다.' },
        { status: 401 },
      )
    return Response.json(
      { docs: await listCompleteQuizzes(req.payload, req) },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  },
}
