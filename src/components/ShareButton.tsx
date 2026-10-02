'use client'
import { useState } from 'react'
import { Share2 } from 'lucide-react'
export function ShareButton({ title, text }: { title: string; text: string }) {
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
              setMessage('공유했습니다.')
            } else {
              await navigator.clipboard.writeText(share.url)
              setMessage('결과 링크를 복사했습니다.')
            }
          } catch (cause) {
            if (cause instanceof Error && cause.name === 'AbortError') return
            setMessage('공유하지 못했습니다. 주소창의 링크를 복사해주세요.')
          }
        }}
      >
        <Share2 size={16} />
        나의 색 공유하기
      </button>
      <span role="status">{message}</span>
    </div>
  )
}
