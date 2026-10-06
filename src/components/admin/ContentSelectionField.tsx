'use client'
import { useEffect, useId, useState } from 'react'

type Collection =
  | 'dictionary'
  | 'pages'
  | 'galleries'
  | 'quiz-questions'
  | 'post-categories'
  | 'gallery-categories'
export function ContentSelectionField({
  value,
  onChange,
  collection,
  single = false,
  ordered = false,
}: {
  value: string
  onChange: (value: string) => void
  collection: Collection
  single?: boolean
  ordered?: boolean
}) {
  const [items, setItems] = useState<{ value: string; label: string }[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const id = useId()
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setItems([])
    setError('')
    async function load() {
      const result: { value: string; label: string }[] = []
      let page = 1
      while (true) {
        const params = new URLSearchParams({
          depth: '0',
          limit: '100',
          page: String(page),
          sort: collection === 'dictionary' ? 'term' : 'title',
        })
        if (!['post-categories', 'gallery-categories'].includes(collection))
          params.set('where[_status][equals]', 'published')
        if (collection === 'pages')
          params.set('where[pageType][equals]', 'post')
        const response = await fetch(`/api/${collection}?${params}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('공개 콘텐츠를 불러오지 못했습니다.')
        const data = await response.json()
        for (const doc of data.docs)
          result.push({
            value: single ? doc.slug : String(doc.id),
            label: doc.term || doc.title,
          })
        if (!data.hasNextPage) break
        page++
      }
      if (!controller.signal.aborted) setItems(result)
    }
    load()
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '콘텐츠를 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [collection, refresh, single])
  const categoryOrder = ['post-categories', 'gallery-categories'].includes(
    collection,
  )
  const selected = value.split(',').filter(Boolean)
  const move = (index: number, direction: number) => {
    const next = [...selected]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next.join(','))
  }
  return (
    <div className="editor-category-field">
      <label htmlFor={id}>
        {categoryOrder
          ? '카테고리 표시 순서 검색'
          : single
            ? '공개 퀴즈 선택'
            : '선별할 공개 콘텐츠 검색'}
      </label>
      {single ? (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={loading}
        >
          <option value="">자동 선택</option>
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      ) : (
        <>
          <input
            id={id}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <p>
            {categoryOrder
              ? '선택한 분류를 아래 순서대로 먼저 표시합니다. 선택하지 않은 분류와 새 분류는 이름순으로 뒤에 이어집니다.'
              : ordered
                ? '수동 선정은 아래 선택 순서로 표시합니다. 선택이 없으면 빈 목록 안내를 표시합니다. 공개 항목만 추가할 수 있습니다.'
                : '선택이 없으면 전체 공개 콘텐츠를 표시합니다.'}
          </p>
          {ordered && (
            <ol className="home-selected-list">
              {selected.map((value, index) => {
                const label =
                  items.find((item) => item.value === value)?.label ||
                  (loading
                    ? '콘텐츠 이름을 불러오는 중…'
                    : '삭제되었거나 미발행된 항목')
                return (
                  <li key={value}>
                    <span>
                      {index + 1}. {label}
                    </span>
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`${label} 위로 이동`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === selected.length - 1}
                      aria-label={`${label} 아래로 이동`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange(
                          selected.filter((id) => id !== value).join(','),
                        )
                      }
                      aria-label={`${label} 선택 해제`}
                    >
                      제거
                    </button>
                  </li>
                )
              })}
            </ol>
          )}

          <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
            {items
              .filter(
                (item) =>
                  item.label
                    .toLocaleLowerCase()
                    .includes(query.toLocaleLowerCase()) ||
                  selected.includes(item.value),
              )
              .map((item) => (
                <label
                  key={item.value}
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    padding: '0.25rem 0',
                  }}
                >
                  <input
                    type="checkbox"
                    disabled={loading}
                    checked={selected.includes(item.value)}
                    onChange={(event) =>
                      onChange(
                        (event.target.checked
                          ? [...selected, item.value]
                          : selected.filter((id) => id !== item.value)
                        ).join(','),
                      )
                    }
                  />
                  {item.label}
                </label>
              ))}
          </div>
        </>
      )}
      {selected.some((id) => !items.some((item) => item.value === id)) &&
        !loading && (
          <p role="alert">
            선택한 항목 중 삭제되거나 미발행된 콘텐츠가 있습니다.
          </p>
        )}
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">공개 콘텐츠를 불러오는 중…</p>}
      <button
        type="button"
        onClick={() => setRefresh(refresh + 1)}
        disabled={loading}
      >
        목록 새로고침
      </button>
      {!!value && (
        <button type="button" onClick={() => onChange('')}>
          선택 해제
        </button>
      )}
    </div>
  )
}
