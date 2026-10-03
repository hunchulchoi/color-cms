import { findQuizResult } from '@/lib/content'
import { shareImage } from '@/lib/share-image'
export const runtime = 'nodejs'
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const result = await findQuizResult(
    query.get('quiz') || '',
    query.get('q1') || '',
    query.get('q2') || '',
  )
  if (!result) return new Response('Not found', { status: 404 })
  return shareImage(result.resultColor.colorCode.hex)
}
