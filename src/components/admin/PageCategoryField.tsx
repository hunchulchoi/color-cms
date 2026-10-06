'use client'

import { useEffect, useState } from 'react'

export function PageCategoryField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const [categories, setCategories] = useState<{ id: number; title: string }[]>(
    [],
  )
  const [revision, setRevision] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    setBusy(true)
    setError('')
    async function load() {
      const docs: { id: number; title: string }[] = []
      let page = 1
      while (true) {
        const response = await fetch(
          `/api/post-categories?limit=100&page=${page}&sort=title`,
          { signal: controller.signal },
        )
        if (!response.ok) throw new Error('카테고리를 불러오지 못했습니다.')
        const result = await response.json()
        docs.push(...result.docs)
        if (!result.hasNextPage) break
        page++
      }
      if (!controller.signal.aborted) setCategories(docs)
    }
    void load()
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '카테고리를 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [revision])
  return (
    <div className="editor-category-field">
      <label>
        <span>포스트 카테고리</span>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={busy}
        >
          <option value="">카테고리 없음</option>
          {categories.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <div>
        <a
          href="/admin/collections/post-categories/create"
          target="_blank"
          rel="noopener noreferrer"
        >
          카테고리 추가
        </a>
        <button
          type="button"
          onClick={() => setRevision((value) => value + 1)}
          disabled={busy}
        >
          목록 새로고침
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
