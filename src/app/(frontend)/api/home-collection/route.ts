import {
  resolveHomeCollection,
  validHomeQuery,
} from '@/lib/visual/resolve-home'
import type { HomeCollectionSettings } from '@/lib/visual/home'
export async function POST(request: Request) {
  const body = await request.text()
  if (body.length > 16000)
    return Response.json({ error: '조회 조건이 너무 큽니다.' }, { status: 400 })
  let settings: HomeCollectionSettings
  try {
    settings = JSON.parse(body)
  } catch {
    return Response.json({ error: '조회 조건을 확인하세요.' }, { status: 400 })
  }
  if (!validHomeQuery(settings))
    return Response.json(
      { error: '홈 추천 목록 설정을 확인하세요.' },
      { status: 400 },
    )
  return Response.json(await resolveHomeCollection(settings), {
    headers: { 'Cache-Control': 'no-store' },
  })
}
