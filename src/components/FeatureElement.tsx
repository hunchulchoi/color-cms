'use client'
import { useEffect, useId, useState } from 'react'
import { DictionarySearch } from './DictionarySearch'
import { ColorCard } from './ColorCard'
import { GalleryExperience } from './GalleryExperience'
import { QuizExperience } from './QuizExperience'
import { StoryCard } from './StoryCard'
import type { ScreenRequest } from '@/lib/dictionary-ui'
import { quizUI } from '@/lib/quiz-ui'
import { listingUI, listingText } from '@/lib/listing-ui'
import Link from 'next/link'
import {
  featureParameters,
  type FeatureType,
  type FeatureSettings,
  type FeatureData,
} from '@/lib/visual/features'

export function FeatureElement({
  kind,
  settings,
  initial,
  request,
}: {
  kind: FeatureType
  settings: FeatureSettings
  initial?: FeatureData
  request?: ScreenRequest
}) {
  const [data, setData] = useState<FeatureData | undefined>(initial)
  const [page, setPage] = useState(initial?.page || request?.page || 1)
  const [query, setQuery] = useState(settings.query)
  const [input, setInput] = useState(settings.query)
  const [category, setCategory] = useState(
    initial?.category ?? request?.category ?? '',
  )
  const [busy, setBusy] = useState(!initial)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const inputID = useId()
  const quizCopy = quizUI(settings.quizUI)
  const copy = listingUI(
    settings.listingUI,
    kind === 'PostFeed' ? 'PostFeed' : 'GalleryFeed',
  )
  const parameters = featureParameters(
    kind,
    settings,
    page,
    query,
    category,
  ).toString()
  useEffect(() => {
    if (kind === 'ColorSearch' && initial) return
    const controller = new AbortController()
    setBusy(true)
    setError('')
    fetch(`/api/features?${parameters}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(copy.errorText)
        const result: FeatureData = await response.json()
        if (!controller.signal.aborted) {
          setData(result)
          if (request && (kind === 'GalleryFeed' || kind === 'PostFeed')) {
            const params = new URLSearchParams()
            if (query.trim() || settings.query) params.set('q', query)
            if (category) params.set('category', category)
            if (result.page > 1) params.set('page', String(result.page))
            const path = kind === 'GalleryFeed' ? '/gallery' : '/stories'
            window.history.replaceState(
              null,
              '',
              `${path}${params.size ? `?${params}` : ''}`,
            )
          }
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(copy.errorText)
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [
    parameters,
    kind,
    initial,
    copy.errorText,
    request,
    query,
    category,
    settings.query,
    refresh,
  ])
  const filterable = kind === 'GalleryFeed' || kind === 'PostFeed'
  return (
    <section className="feature-element" aria-busy={busy}>
      {(settings.title || settings.description) && (
        <header className="section-top">
          <div>
            {settings.title && <h2>{settings.title}</h2>}
            {settings.description && (
              <p style={{ whiteSpace: 'pre-line' }}>{settings.description}</p>
            )}
          </div>
        </header>
      )}
      {filterable && (
        <>
          <form
            className="story-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              setQuery(input)
              setPage(1)
              setRefresh((value) => value + 1)
            }}
          >
            <label htmlFor={inputID}>{copy.searchLabel}</label>
            <input
              id={inputID}
              type="search"
              maxLength={80}
              value={input}
              placeholder={copy.placeholder}
              onChange={(event) => setInput(event.target.value)}
            />
            <button className="button" type="submit" disabled={busy}>
              {copy.searchButton}
            </button>
          </form>
          {!!data?.categories?.length && (
            <div
              className="gallery-filter"
              role="group"
              aria-label={copy.categoriesLabel}
            >
              <button
                aria-pressed={!category}
                onClick={() => {
                  setCategory('')
                  setPage(1)
                }}
              >
                {copy.allLabel}
              </button>
              {data.categories.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={category === String(item.id)}
                  onClick={() => {
                    setCategory(String(item.id))
                    setPage(1)
                  }}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{copy.loadingText}</p>}
      {data?.kind === 'ColorSearch' && (
        <DictionarySearch
          key={`${settings.query}:${data.page}`}
          initial={{
            docs: data.colors || [],
            totalDocs: data.totalDocs,
            page: data.page,
            totalPages: data.totalPages,
            hasNextPage: data.hasNextPage,
          }}
          initialQuery={settings.query}
          syncURL={request !== undefined}
          emptyText={settings.emptyText}
          ui={settings.dictionaryUI}
        />
      )}
      {filterable && data && (
        <p className="story-result-count" role="status">
          {busy
            ? copy.loadingText
            : listingText(copy.countLabel, { count: data.totalDocs })}
        </p>
      )}
      {data?.kind === 'ColorList' && (
        <div className="color-grid">
          {data.colors?.map((color, index) => (
            <ColorCard key={color.id} color={color} index={index} />
          ))}
        </div>
      )}
      {data?.kind === 'PostFeed' && (
        <div className="story-grid">
          {data.posts?.map((post, index) => (
            <StoryCard key={post.id} page={post} index={index} />
          ))}
        </div>
      )}
      {data?.kind === 'GalleryFeed' && (
        <GalleryExperience
          key={`${data.page}-${category}`}
          galleries={data.galleries || []}
          categories={[]}
          showFilters={false}
          emptyText={settings.emptyText}
          ui={settings.listingUI}
        />
      )}
      {data?.kind === 'Quiz' &&
        (data.quiz ? (
          <QuizExperience
            key={data.quiz.slug}
            quiz={data.quiz}
            embedded
            ui={settings.quizUI}
            introImage={settings.quizIntroImage}
            calculatingImage={settings.quizCalculatingImage}
          />
        ) : (
          <div className="empty-state">
            <h2>{quizCopy.emptyTitle}</h2>
            <p>{quizCopy.emptyDescription}</p>
            <Link className="button" href="/dictionary">
              {quizCopy.emptyButton}
            </Link>
          </div>
        ))}
      {data &&
        !['ColorSearch', 'Quiz', 'GalleryFeed'].includes(kind) &&
        !busy &&
        (data.kind === 'PostFeed'
          ? !data.posts?.length
          : !data.colors?.length) && (
          <div className="empty-state">
            <h2>{filterable ? copy.emptyTitle : settings.emptyText}</h2>
            {filterable && <p>{copy.emptyText}</p>}
          </div>
        )}
      {data &&
        !['ColorSearch', 'Quiz'].includes(kind) &&
        (data.totalPages > 1 || data.page > 1) && (
          <nav className="pagination" aria-label="콘텐츠 페이지">
            <button
              disabled={busy || page <= 1}
              onClick={() => setPage(page - 1)}
            >
              {copy.previousLabel}
            </button>
            <span>
              {data.page} / {data.totalPages}
            </span>
            <button
              disabled={busy || !data.hasNextPage}
              onClick={() => setPage(page + 1)}
            >
              {copy.nextLabel}
            </button>
          </nav>
        )}
    </section>
  )
}
