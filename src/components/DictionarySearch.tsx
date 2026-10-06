'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, ArrowRight } from 'lucide-react'
import {
  dictionaryUI,
  dictionaryText,
  recommendedTerms,
  type DictionaryUI,
} from '@/lib/dictionary-ui'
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
  syncURL = true,
  emptyText,
  ui,
}: {
  initial: Results
  initialQuery: string
  syncURL?: boolean
  emptyText?: string
  ui?: Partial<DictionaryUI>
}) {
  const copy = dictionaryUI(ui)
  const emptyDescription = ui?.emptyText || emptyText || copy.emptyText
  const router = useRouter()
  const searchID = useId()
  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(initial.page)
  const [results, setResults] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [focused, setFocused] = useState(false)
  const [active, setActive] = useState(-1)
  const first = useRef(true)
  const suggestions = query.trim() ? results.docs.slice(0, 6) : []
  const showSuggestions = focused && suggestions.length > 0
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
        if (!response.ok) throw new Error(copy.errorText)
        const result: Results = await response.json()
        if (controller.signal.aborted) return
        setResults(result)
        const params = new URLSearchParams()
        if (query.trim()) params.set('q', query)
        if (result.page > 1) params.set('page', String(result.page))
        const search = params.toString()
        if (syncURL)
          window.history.replaceState(
            null,
            '',
            `/dictionary${search ? `?${search}` : ''}`,
          )
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : copy.errorText)
      } finally {
        if (!controller.signal.aborted) setBusy(false)
      }
    }, 300)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [query, page, syncURL, copy.errorText])
  useEffect(() => {
    setActive(-1)
  }, [query])
  const go = (slug: string) => router.push(`/dictionary/${slug}`)
  const submit = () => {
    const target = suggestions[active] || suggestions[0]
    if (target) go(target.slug)
  }
  return (
    <>
      <form
        className="dictionary-search"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        role="search"
      >
        <Search size={22} aria-hidden="true" />
        <label className="sr-only" htmlFor={searchID}>
          {copy.searchLabel}
        </label>
        <input
          id={searchID}
          type="search"
          maxLength={80}
          value={query}
          autoComplete="off"
          placeholder={copy.placeholder}
          role="combobox"
          aria-expanded={showSuggestions}
          aria-controls={`${searchID}-suggestions`}
          aria-activedescendant={
            active >= 0 ? `${searchID}-suggestion-${active}` : undefined
          }
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (!suggestions.length) return
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((active + 1) % suggestions.length)
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive(
                active < 0
                  ? suggestions.length - 1
                  : (active - 1) % suggestions.length,
              )
            }
          }}
        />
        {query && (
          <button
            type="button"
            aria-label={copy.clearLabel}
            onClick={() => {
              setQuery('')
              setPage(1)
            }}
          >
            <X size={20} />
          </button>
        )}
      </form>
      {showSuggestions && (
        <ul
          className="search-dropdown"
          id={`${searchID}-suggestions`}
          role="listbox"
          aria-label="검색 추천"
        >
          {suggestions.map((color, index) => (
            <li key={color.id} role="presentation">
              <button
                type="button"
                id={`${searchID}-suggestion-${index}`}
                role="option"
                aria-selected={active === index}
                className={active === index ? 'active' : ''}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(color.slug)}
              >
                <i
                  className="suggestion-swatch"
                  style={{ backgroundColor: color.colorCode.hex }}
                  aria-hidden="true"
                />
                <span className="suggestion-term">{color.term}</span>
                <span className="suggestion-hex">{color.colorCode.hex}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {recommendedTerms(copy.recommendations).length > 0 && (
        <div className="search-suggestions">
          <span>{copy.recommendationsLabel}</span>
          {recommendedTerms(copy.recommendations).map((word) => (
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
      )}
      <div className="results-heading">
        <h2>
          {query ? dictionaryText(copy.resultsTitle, { query }) : copy.allTitle}
        </h2>
        <span role="status">
          {busy
            ? copy.loadingText
            : dictionaryText(copy.countLabel, { count: results.totalDocs })}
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
          <h3>{copy.emptyTitle}</h3>
          <p>{emptyDescription}</p>
          <button
            className="button secondary"
            type="button"
            onClick={() => {
              setQuery('')
              setPage(1)
            }}
          >
            {copy.allButton}
          </button>
        </div>
      )}
      {results.totalPages > 1 && (
        <nav className="pagination" aria-label="검색 결과 페이지">
          <button
            disabled={page <= 1 || busy}
            onClick={() => setPage(page - 1)}
          >
            {copy.previousLabel}
          </button>
          <span>
            {results.page} / {results.totalPages}
          </span>
          <button
            disabled={!results.hasNextPage || busy}
            onClick={() => setPage(page + 1)}
          >
            {copy.nextLabel}
          </button>
        </nav>
      )}
    </>
  )
}
