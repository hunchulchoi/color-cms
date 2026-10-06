'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
export function QuizCloneButton({ id }: { id: number | string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  return (
    <div style={{ marginTop: 16 }}>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setError('')
          try {
            const response = await fetch(`/api/quiz-questions/${id}/clone`, {
              method: 'POST',
            })
            const data = await response.json()
            if (!response.ok)
              throw new Error(data.error || '퀴즈 복제를 완료하지 못했습니다.')
            router.push(`/admin/collections/quiz-questions/${data.id}`)
          } catch (cause) {
            setError(
              cause instanceof Error
                ? cause.message
                : '퀴즈 복제를 완료하지 못했습니다.',
            )
            setBusy(false)
          }
        }}
      >
        {busy ? '질문과 분기 복제 중…' : '질문과 모든 분기를 초안으로 복제'}
      </button>
      <p>
        현재 발행된 완성 퀴즈를 새 주소의 초안으로 복제합니다. 기존 운영 퀴즈와
        공유 결과 주소는 유지됩니다.
      </p>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
