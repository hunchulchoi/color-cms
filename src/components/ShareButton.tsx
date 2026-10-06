'use client'
import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { quizUI, type QuizUI } from '@/lib/quiz-ui'
export function ShareButton({
  title,
  text,
  ui,
}: {
  title: string
  text: string
  ui?: Partial<QuizUI>
}) {
  const copy = quizUI(ui)
  const [message, setMessage] = useState('')
  return (
    <div className="share-control">
      <button
        className="button"
        onClick={async () => {
          const share = { title, text, url: window.location.href }
          try {
            if (
              navigator.share &&
              (!navigator.canShare || navigator.canShare(share))
            ) {
              await navigator.share(share)
              setMessage(copy.sharedText)
            } else {
              await navigator.clipboard.writeText(share.url)
              setMessage(copy.copiedText)
            }
          } catch (cause) {
            if (cause instanceof Error && cause.name === 'AbortError') return
            setMessage(copy.shareError)
          }
        }}
      >
        <Share2 size={16} />
        {copy.shareLabel}
      </button>
      <span role="status">{message}</span>
    </div>
  )
}
