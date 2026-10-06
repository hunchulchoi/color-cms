'use client'
import { useEffect, useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import Link from 'next/link'
import type { QuizRule } from '@/payload-types'
import {
  quizConnectionSummary,
  type AuthoringOption,
} from '@/lib/quiz-authoring'
import { loadQuizBranches } from '@/lib/quiz-admin-data'
import { QuizCloneButton } from './QuizCloneButton'

export function QuizConnectionSummary() {
  const { id } = useDocumentInfo()
  const fields = useFormFields(([fields]) => fields)
  const [rules, setRules] = useState<QuizRule[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const options: AuthoringOption[] = []
  for (let index = 0; ; index++) {
    const label = fields[`options.${index}.label`]?.value
    if (label === undefined) break
    options.push({
      label: String(label),
      optionKey: String(fields[`options.${index}.optionKey`]?.value || ''),
    })
  }
  useEffect(() => {
    setRules([])
    setError('')
    if (!id) return
    const controller = new AbortController()
    setLoading(true)
    loadQuizBranches(id, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setRules(items)
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '분기를 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [id, refresh])
  const summary = quizConnectionSummary({ options }, rules)
  return (
    <section
      style={{ marginBottom: 24 }}
      aria-label="두 번째 질문 연결 요약"
      aria-busy={loading}
    >
      <h3>두 번째 질문 연결</h3>
      {!id ? (
        <p>첫 번째 질문을 저장한 뒤 두 번째 질문을 연결하세요.</p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setRefresh(refresh + 1)}
            disabled={loading}
          >
            연결 새로고침
          </button>
          {error && <p role="alert">{error}</p>}
          <ul>
            {summary.map((item, index) => (
              <li key={item.key || index}>
                {item.label || '이름 없는 선택지'} —{' '}
                {loading ? '확인 중…' : item.statusLabel}{' '}
                {item.ruleID && (
                  <Link href={`/admin/collections/quiz-rules/${item.ruleID}`}>
                    두 번째 질문 편집
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <Link href="/admin/collections/quiz-rules/create">
            + 두 번째 질문 만들기
          </Link>
        </>
      )}
      <p>
        첫 질문은 4~7개 선택지, 두 번째 질문은 최소 2개 선택지를 사용합니다.
        공개 연결 완료 상태여야 운영 퀴즈로 사용할 수 있습니다.
      </p>
      {id && <QuizCloneButton id={id} />}
    </section>
  )
}
