'use client'
import { useEffect, useId, useState } from 'react'
export function HomeCategoryField({
  value,
  onChange,
  collection,
}: {
  value: string
  onChange: (value: string) => void
  collection: 'post-categories' | 'gallery-categories'
}) {
  const id = useId()
  const [items, setItems] = useState<{ id: number; title: string }[]>([])
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setItems([])
    setError('')
    async function load() {
      let page = 1
      const items: { id: number; title: string }[] = []
      while (true) {
        const response = await fetch(
          `/api/${collection}?depth=0&limit=100&page=${page}&sort=title`,
          { signal: controller.signal },
        )
        if (!response.ok) throw new Error('카테고리를 불러오지 못했습니다.')
        const data = await response.json()
        items.push(...data.docs)
        if (!data.hasNextPage) break
        page++
      }
      if (!controller.signal.aborted) setItems(items)
    }
    load().catch((cause) => {
      if (!controller.signal.aborted)
        setError(cause instanceof Error ? cause.message : '조회 오류')
    })
    return () => controller.abort()
  }, [collection, refresh])
  return (
    <div className="editor-category-field">
      <label htmlFor={id}>자동 선정 카테고리</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">전체 카테고리</option>
        {value && !items.some((item) => String(item.id) === value) && (
          <option value={value}>사용할 수 없는 카테고리</option>
        )}
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.title}
          </option>
        ))}
      </select>
      <button type="button" onClick={() => setRefresh((n) => n + 1)}>
        목록 새로고침
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
