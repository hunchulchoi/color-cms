'use client'
import { useEffect, useId, useState } from 'react'
import { DictionarySearch } from './DictionarySearch'
import { ColorCard } from './ColorCard'
import { GalleryExperience } from './GalleryExperience'
import { QuizExperience } from './QuizExperience'
import { StoryCard } from './StoryCard'
import type { ScreenRequest } from '@/lib/dictionary-ui'
import { quizUI } from '@/lib/quiz-ui'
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
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [input, setInput] = useState('')
  const [category, setCategory] = useState('')
  const [busy, setBusy] = useState(!initial)
  const [error, setError] = useState('')
  const inputID = useId()
  const quizCopy = quizUI(settings.quizUI)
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
        if (!response.ok) throw new Error('콘텐츠를 불러오지 못했습니다.')
        const result: FeatureData = await response.json()
        if (!controller.signal.aborted) setData(result)
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : '콘텐츠를 불러오지 못했습니다.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [parameters, kind, initial])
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
            }}
          >
            <label htmlFor={inputID}>콘텐츠 검색</label>
            <input
              id={inputID}
              type="search"
              maxLength={80}
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button className="button" type="submit" disabled={busy}>
              검색
            </button>
          </form>
          {!!data?.categories?.length && (
            <div
              className="gallery-filter"
              role="group"
              aria-label="콘텐츠 카테고리"
            >
              <button
                aria-pressed={!category}
                onClick={() => {
                  setCategory('')
                  setPage(1)
                }}
              >
                전체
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
      {!data && !error && <p role="status">콘텐츠를 불러오는 중…</p>}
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
        data.totalDocs === 0 && (
          <p className="empty-state">{settings.emptyText}</p>
        )}
      {data &&
        !['ColorSearch', 'Quiz'].includes(kind) &&
        data.totalPages > 1 && (
          <nav className="pagination" aria-label="콘텐츠 페이지">
            <button
              disabled={busy || page <= 1}
              onClick={() => setPage(page - 1)}
            >
              이전
            </button>
            <span>
              {data.page} / {data.totalPages}
            </span>
            <button
              disabled={busy || !data.hasNextPage}
              onClick={() => setPage(page + 1)}
            >
              다음
            </button>
          </nav>
        )}
    </section>
  )
}
