'use client'
import { useEffect, useId, useState } from 'react'
import { useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import type { QuizQuestion } from '@/payload-types'
import { loadQuizBranches, questionID } from '@/lib/quiz-admin-data'
type Option = { optionKey: string; label: string }
export function QuizOptionPicker({
  value,
  onChange,
  options,
  occupied,
  loading,
  readOnly = false,
  error,
}: {
  value: string
  onChange: (value: string) => void
  options: Option[]
  occupied: string[]
  loading: boolean
  readOnly?: boolean
  error?: string
}) {
  const id = useId()
  const stale = Boolean(
    value && !options.some((item) => item.optionKey === value),
  )
  return (
    <div className="field-type text" style={{ marginBottom: 24 }}>
      <label htmlFor={id}>첫 번째 선택지</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={readOnly || loading || !options.length}
        aria-invalid={Boolean(error || stale)}
        style={{ display: 'block', width: '100%', padding: 12, marginTop: 8 }}
      >
        <option value="">
          {loading
            ? '선택지를 불러오는 중…'
            : '첫 번째 질문의 선택지를 선택하세요'}
        </option>
        {stale && <option value={value}>기존 연결을 다시 선택하세요</option>}
        {options.map((item) => (
          <option
            key={item.optionKey}
            value={item.optionKey}
            disabled={occupied.includes(item.optionKey)}
          >
            {item.label}
            {occupied.includes(item.optionKey)
              ? ' (연결된 두 번째 질문 있음)'
              : ''}
          </option>
        ))}
      </select>
      <p>
        첫 번째 질문을 고른 뒤 선택지 이름으로 연결하세요. 이미 다른 두 번째
        질문과 연결된 선택지는 다시 사용할 수 없습니다.
      </p>
      {(error || stale) && (
        <p role="alert">
          {error ||
            '선택한 질문에 기존 선택지가 없습니다. 이름으로 다시 선택하세요.'}
        </p>
      )}
    </div>
  )
}
export function QuizFirstOptionField({ path, readOnly }: TextFieldClientProps) {
  const { value, setValue, errorMessage, showError } = useField<string>({
    path,
  })
  const selected = useFormFields(([fields]) => fields.question?.value)
  const id = questionID(selected)
  const document = useDocumentInfo()
  const [options, setOptions] = useState<Option[]>([])
  const [occupied, setOccupied] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    setOptions([])
    setOccupied([])
    setError('')
    if (!id) {
      setLoading(false)
      return
    }
    const controller = new AbortController()
    setLoading(true)
    async function load() {
      const [response, rules] = await Promise.all([
        fetch(`/api/quiz-questions/${id}?draft=true&depth=0`, {
          signal: controller.signal,
        }),
        loadQuizBranches(id!, controller.signal),
      ])
      if (!response.ok) throw new Error('첫 번째 질문을 불러오지 못했습니다.')
      const question: QuizQuestion = await response.json()
      if (controller.signal.aborted) return
      setOptions(question.options)
      setOccupied(
        rules
          .filter((rule) => String(rule.id) !== String(document.id))
          .map((rule) => rule.q1OptionKey),
      )
    }
    load()
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '선택지를 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [id, document.id])
  return (
    <QuizOptionPicker
      value={value || ''}
      onChange={setValue}
      options={options}
      occupied={occupied}
      loading={loading}
      readOnly={Boolean(readOnly)}
      error={error || (showError ? errorMessage : undefined)}
    />
  )
}
