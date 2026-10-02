import { NextResponse } from 'next/server'
import { findColors } from '@/lib/content'
export const dynamic = 'force-dynamic'
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const query = params.get('q') || ''
  const page = Number(params.get('page') || 1)
  if (
    query.length > 80 ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 1000
  )
    return NextResponse.json(
      { error: '검색어 또는 페이지 번호를 확인해주세요.' },
      { status: 400 },
    )
  const result = await findColors(query, page)
  return NextResponse.json(
    {
      ...result,
      docs: result.docs.map(
        ({ id, term, slug, summary, colorCode, aliases }) => ({
          id,
          term,
          slug,
          summary,
          colorCode,
          aliases,
        }),
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
