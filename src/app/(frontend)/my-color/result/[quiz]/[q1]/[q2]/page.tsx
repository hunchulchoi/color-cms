import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findQuizResult } from '@/lib/content'
import { CopyButton } from '@/components/CopyButton'
import { ShareButton } from '@/components/ShareButton'
import { contentMetadata } from '@/lib/site'
import Image from 'next/image'
import { mediaSrc } from '@/lib/media'
import { findQuizSettings } from '@/lib/quiz-settings'
import { quizUI, quizResultCopy } from '@/lib/quiz-ui'
export const revalidate = 60
type Props = { params: Promise<{ quiz: string; q1: string; q2: string }> }
export async function generateMetadata({ params }: Props) {
  const p = await params
  const result = await findQuizResult(p.quiz, p.q1, p.q2)
  const { ui } = await findQuizSettings()
  const copy = result
    ? quizResultCopy(quizUI(ui), result.resultColor, result.resultMessage)
    : null
  const metadata = await contentMetadata({
    title: copy?.title || '결과를 찾을 수 없습니다',
    description: copy?.message,
    path: result ? `/my-color/result/${p.quiz}/${p.q1}/${p.q2}` : undefined,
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
          alt: copy?.title || '나의 컬러 결과',
        },
      ],
    },
  }
}
export default async function ResultPage({ params }: Props) {
  const p = await params
  const result = await findQuizResult(p.quiz, p.q1, p.q2)
  if (!result) notFound()
  const settings = await findQuizSettings()
  const ui = quizUI(settings.ui)
  const copy = quizResultCopy(ui, result.resultColor, result.resultMessage)
  const metadata = await contentMetadata({
    title: copy.title,
    description: copy.message,
  })
  const color = result.resultColor
  return (
    <main className="shell result-main">
      <span className="eyebrow">{ui.resultEyebrow}</span>
      <h1>{ui.resultTitle}</h1>
      {settings.resultImage && (
        <Image
          className="quiz-result-image"
          src={mediaSrc(settings.resultImage)}
          alt={settings.resultImage.alt}
          width={settings.resultImage.width || 1200}
          height={settings.resultImage.height || 600}
        />
      )}
      <section className="result-card">
        <div
          className="result-swatch"
          style={{ backgroundColor: color.colorCode.hex }}
        >
          <span>{ui.resultSwatchLabel}</span>
          <span>{color.colorCode.hex}</span>
        </div>
        <div className="result-copy">
          <span className="number-label">{ui.resultColorLabel}</span>
          <h2>{color.term}</h2>
          <p style={{ whiteSpace: 'pre-line' }}>{copy.message}</p>
          <CopyButton label="HEX" value={color.colorCode.hex} />
          <Link className="text-link" href={`/dictionary/${color.slug}`}>
            {ui.resultReadLabel}
          </Link>
        </div>
      </section>
      <div className="result-actions">
        <ShareButton
          title={String(metadata.title || copy.title)}
          text={copy.message}
          ui={ui}
        />
        <Link className="button secondary" href="/my-color">
          {ui.retryLabel}
        </Link>
      </div>
      <p className="quiz-disclaimer">{ui.resultDisclaimer}</p>
    </main>
  )
}
