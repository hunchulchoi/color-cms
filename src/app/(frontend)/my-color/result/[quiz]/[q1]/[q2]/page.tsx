import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findQuizResult } from '@/lib/content'
import { CopyButton } from '@/components/CopyButton'
import { ShareButton } from '@/components/ShareButton'
import { contentMetadata } from '@/lib/site'
export const revalidate = 60
type Props = { params: Promise<{ quiz: string; q1: string; q2: string }> }
export async function generateMetadata({ params }: Props) {
  const p = await params
  const result = await findQuizResult(p.quiz, p.q1, p.q2)
  const metadata = await contentMetadata({
    title: result
      ? `나의 컬러는 ${result.resultColor.term}`
      : '결과를 찾을 수 없습니다',
    description: result?.resultMessage,
  })
  const shareURL = `/api/quiz/share?${new URLSearchParams(p)}`
  return {
    ...metadata,
    twitter: {
      ...metadata.twitter,
      card: 'summary_large_image',
      images: [shareURL],
    },
    openGraph: {
      ...metadata.openGraph,
      images: [
        {
          url: shareURL,
          width: 1200,
          height: 630,
          alt: '나의 컬러 결과',
        },
      ],
    },
  }
}
export default async function ResultPage({ params }: Props) {
  const p = await params
  const result = await findQuizResult(p.quiz, p.q1, p.q2)
  if (!result) notFound()
  const color = result.resultColor
  return (
    <main className="shell result-main">
      <span className="eyebrow">YOUR COLOR, YOUR MOMENT</span>
      <h1>지금의 당신을 닮은 색.</h1>
      <section className="result-card">
        <div
          className="result-swatch"
          style={{ backgroundColor: color.colorCode.hex }}
        >
          <span>COLOR ARCHIVE / YOUR COLOR</span>
          <span>{color.colorCode.hex}</span>
        </div>
        <div className="result-copy">
          <span className="number-label">당신의 컬러는</span>
          <h2>{color.term}</h2>
          <p>{result.resultMessage}</p>
          <CopyButton label="HEX" value={color.colorCode.hex} />
          <Link className="text-link" href={`/dictionary/${color.slug}`}>
            이 색의 이야기 읽기 ↗
          </Link>
        </div>
      </section>
      <div className="result-actions">
        <ShareButton
          title={`나의 컬러는 ${color.term}`}
          text={result.resultMessage}
        />
        <Link className="button secondary" href="/my-color">
          다시 해보기 ↺
        </Link>
      </div>
      <p className="quiz-disclaimer">
        오늘의 취향은 내일 또 다른 색이 될 수 있어요.
      </p>
    </main>
  )
}
