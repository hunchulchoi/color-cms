'use client'
import { useEffect, useRef, useState } from 'react'
import { Search, X, ArrowRight } from 'lucide-react'
import { ColorCard, type ColorSummary } from './ColorCard'
type Results = {
  docs: ColorSummary[]
  totalDocs: number
  page: number
  totalPages: number
  hasNextPage: boolean
}
export function DictionarySearch({
  initial,
  initialQuery,
}: {
  initial: Results
  initialQuery: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(1)
  const [results, setResults] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const controller = new AbortController()
    setBusy(true)
    setError('')
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/dictionary/search?q=${encodeURIComponent(query)}&page=${page}`,
          { signal: controller.signal },
        )
        if (!response.ok)
          throw new Error('검색 결과를 불러오지 못했습니다. 다시 시도해주세요.')
        const result: Results = await response.json()
        if (!controller.signal.aborted) setResults(result)
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '검색 오류가 발생했습니다.',
          )
      } finally {
        if (!controller.signal.aborted) setBusy(false)
      }
    }, 300)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [query, page])
  return (
    <>
      <form
        className="dictionary-search"
        onSubmit={(event) => event.preventDefault()}
        role="search"
      >
        <Search size={22} aria-hidden="true" />
        <label className="sr-only" htmlFor="color-search">
          컬러 사전 검색
        </label>
        <input
          id="color-search"
          type="search"
          maxLength={80}
          value={query}
          autoComplete="off"
          placeholder="색 이름, 느낌, 초성으로 검색해보세요"
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => {
              setQuery('')
              setPage(1)
            }}
          >
            <X size={20} />
          </button>
        )}
      </form>
      <div className="search-suggestions">
        <span>이렇게 찾아보세요</span>
        {['숲', '노을', 'ㅅㅎ', '#D9A38F'].map((word) => (
          <button
            type="button"
            key={word}
            onClick={() => {
              setQuery(word)
              setPage(1)
            }}
          >
            {word} <ArrowRight size={12} />
          </button>
        ))}
      </div>
      <div className="results-heading">
        <h2>{query ? `“${query}” 검색 결과` : '모든 색의 기록'}</h2>
        <span role="status">
          {busy ? '검색 중…' : `${results.totalDocs}개의 색`}
        </span>
      </div>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className="color-grid" aria-busy={busy}>
        {results.docs.map((color, index) => (
          <ColorCard
            key={color.id}
            color={color}
            index={(results.page - 1) * 24 + index}
          />
        ))}
      </div>
      {!busy && !error && results.docs.length === 0 && (
        <div className="empty-state">
          <span aria-hidden="true">◯</span>
          <h3>아직 기록하지 않은 색이에요.</h3>
          <p>다른 이름이나 초성으로 찾아보세요.</p>
          <button
            className="button secondary"
            type="button"
            onClick={() => {
              setQuery('')
              setPage(1)
            }}
          >
            전체 색 보기
          </button>
        </div>
      )}
      {results.totalPages > 1 && (
        <nav className="pagination" aria-label="검색 결과 페이지">
          <button
            disabled={page <= 1 || busy}
            onClick={() => setPage(page - 1)}
          >
            이전
          </button>
          <span>
            {results.page} / {results.totalPages}
          </span>
          <button
            disabled={!results.hasNextPage || busy}
            onClick={() => setPage(page + 1)}
          >
            다음
          </button>
        </nav>
      )}
    </>
  )
}
