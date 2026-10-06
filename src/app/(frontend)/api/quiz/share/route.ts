import { findQuizResult } from '@/lib/content'
import { shareImage } from '@/lib/share-image'
import { findQuizSettings } from '@/lib/quiz-settings'
import { quizUI, quizResultCopy } from '@/lib/quiz-ui'
import { contentMetadata } from '@/lib/site'
export const runtime = 'nodejs'
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const result = await findQuizResult(
    query.get('quiz') || '',
    query.get('q1') || '',
    query.get('q2') || '',
  )
  if (!result) return new Response('Not found', { status: 404 })
  const settings = await findQuizSettings()
  const copy = quizResultCopy(
    quizUI(settings.ui),
    result.resultColor,
    result.resultMessage,
  )
  const metadata = await contentMetadata({
    title: copy.title,
    description: copy.message,
  })
  return shareImage({
    hex: result.resultColor.colorCode.hex,
    term: result.resultColor.term,
    title: String(metadata.title || copy.title),
    message: copy.message,
    image: settings.shareImage,
  })
}
