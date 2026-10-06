'use client'
import { useEffect, useId, useState } from 'react'
import type { Page } from '@/payload-types'
import type { NavigationLink } from '@/lib/navigation-model'
import { SYSTEM_PAGE_OPTIONS, isSystemPageKey } from '@/lib/page-model'
export function HomeLinkField({
  value,
  onChange,
  label,
}: {
  value: NavigationLink
  onChange: (value: NavigationLink) => void
  label?: string
}) {
  const [pages, setPages] = useState<Page[]>([])
  const [loading, setLoading] = useState(value.targetType === 'page')
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const id = useId()
  const pageID = typeof value.page === 'object' ? value.page?.id : value.page
  const change = (patch: Partial<NavigationLink>) =>
    onChange({ ...value, ...patch })
  useEffect(() => {
    if (value.targetType !== 'page') return
    const controller = new AbortController()
    setLoading(true)
    setError('')
    async function load() {
      const docs: Page[] = []
      let page = 1
      while (true) {
        const params = new URLSearchParams({
          depth: '0',
          limit: '100',
          page: String(page),
          sort: 'title',
          'where[_status][equals]': 'published',
          'where[pageType][not_equals]': 'system',
        })
        for (const key of ['title', 'slug', 'pageType', 'systemKey', '_status'])
          params.set(`select[${key}]`, 'true')
        const response = await fetch(`/api/pages?${params}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('공개 페이지를 불러오지 못했습니다.')
        const data = await response.json()
        docs.push(...data.docs)
        if (!data.hasNextPage) break
        page++
      }
      if (!controller.signal.aborted) setPages(docs)
    }
    load()
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : '조회 오류')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [value.targetType, refresh])
  return (
    <fieldset className="editor-category-field home-link-field">
      <legend>{label || '버튼'}</legend>
      <label htmlFor={`${id}-label`}>문구</label>
      <input
        id={`${id}-label`}
        value={value.label || ''}
        maxLength={120}
        onChange={(event) => change({ label: event.target.value })}
      />
      <label>
        <input
          type="checkbox"
          checked={value.visible !== false}
          onChange={(event) => change({ visible: event.target.checked })}
        />
        버튼 표시
      </label>
      <label htmlFor={`${id}-target`}>연결 유형</label>
      <select
        id={`${id}-target`}
        value={value.targetType || 'system'}
        onChange={(event) =>
          change({
            targetType: event.target.value as NavigationLink['targetType'],
            page: null,
            url: '',
            systemKey: 'home',
          })
        }
      >
        <option value="system">기능 화면</option>
        <option value="page">일반 페이지·포스트</option>
        <option value="external">외부 링크</option>
      </select>
      {value.targetType === 'system' && (
        <>
          <label htmlFor={`${id}-system`}>기능 화면</label>
          <select
            id={`${id}-system`}
            value={value.systemKey || ''}
            onChange={(event) => {
              if (isSystemPageKey(event.target.value))
                change({ systemKey: event.target.value })
            }}
          >
            <option value="">선택하세요</option>
            {SYSTEM_PAGE_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </>
      )}
      {value.targetType === 'page' && (
        <>
          <label htmlFor={`${id}-page`}>공개 페이지</label>
          <select
            id={`${id}-page`}
            value={pageID || ''}
            disabled={loading}
            onChange={(event) =>
              change({
                page:
                  pages.find(
                    (page) => page.id === Number(event.target.value),
                  ) || null,
              })
            }
          >
            <option value="">선택하세요</option>
            {pageID && !pages.some((page) => page.id === pageID) && (
              <option value={pageID}>
                {loading ? '대상을 불러오는 중…' : '삭제되었거나 미발행된 대상'}
              </option>
            )}
            {pages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={loading}
            onClick={() => setRefresh((n) => n + 1)}
          >
            목록 새로고침
          </button>
          {pageID && !loading && !pages.some((page) => page.id === pageID) && (
            <p role="alert">
              대상을 다시 선택하거나 버튼을 숨긴 뒤 발행하세요.
            </p>
          )}
        </>
      )}
      {value.targetType === 'external' && (
        <>
          <label htmlFor={`${id}-url`}>HTTP/HTTPS 주소</label>
          <input
            id={`${id}-url`}
            value={value.url || ''}
            onChange={(event) => change({ url: event.target.value })}
            maxLength={2048}
          />
        </>
      )}
      <label>
        <input
          type="checkbox"
          checked={Boolean(value.newTab)}
          onChange={(event) => change({ newTab: event.target.checked })}
        />
        새 창에서 열기
      </label>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  )
}
