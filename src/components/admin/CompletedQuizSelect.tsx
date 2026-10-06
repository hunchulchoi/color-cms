'use client'
import { useEffect, useId, useState } from 'react'
export function CompletedQuizSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  const [items, setItems] = useState<
    { id: number; slug: string; title: string }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetch('/api/quiz-questions/ready', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error('완성된 퀴즈 목록을 불러오지 못했습니다.')
        const data = await response.json()
        if (!controller.signal.aborted) setItems(data.docs)
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '퀴즈 목록을 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [refresh])
  const missing = Boolean(
    value && !loading && !items.some((item) => item.slug === value),
  )
  return (
    <div className="editor-category-field">
      <label htmlFor={id}>운영할 완성 퀴즈</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={loading}
      >
        <option value="">퀴즈를 선택하세요</option>
        {missing && (
          <option value={value}>선택된 퀴즈의 공개 연결을 확인하세요</option>
        )}
        {items.map((item) => (
          <option key={item.id} value={item.slug}>
            {item.title}
          </option>
        ))}
      </select>
      <p>
        모든 질문·분기·결과가 발행된 퀴즈만 선택할 수 있습니다. 새 질문을
        추가해도 이 선택은 바뀌지 않습니다.
      </p>
      <button
        type="button"
        disabled={loading}
        onClick={() => setRefresh(refresh + 1)}
      >
        퀴즈 목록 새로고침
      </button>
      {(error || missing) && (
        <p role="alert">
          {error || '선택한 퀴즈에 미발행되거나 누락된 연결이 있습니다.'}
        </p>
      )}
    </div>
  )
}
