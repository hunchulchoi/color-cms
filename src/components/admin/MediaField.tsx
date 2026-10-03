'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { ImagePlus, Search, Upload, X } from 'lucide-react'
import type { Media } from '@/payload-types'
import { mediaSrc } from '@/lib/media'

export function MediaField({
  value,
  onChange,
}: {
  value: Media | null
  onChange: (value: Media | null) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<Media[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const fileInput = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({
          limit: '24',
          page: String(page),
          sort: '-createdAt',
          depth: '0',
        })
        if (query) params.set('where[alt][contains]', query)
        const response = await fetch(`/api/media?${params}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('미디어를 불러오지 못했습니다.')
        const data = await response.json()
        setItems((previous) =>
          page === 1 ? data.docs : [...previous, ...data.docs],
        )
        setHasMore(data.hasNextPage)
      } catch (error) {
        if (!controller.signal.aborted)
          setError(
            error instanceof Error
              ? error.message
              : '미디어를 불러오지 못했습니다.',
          )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 200)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, query, page, refresh])
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement as HTMLElement | null
    dialog.current
      ?.querySelector<HTMLInputElement>('input[type="search"]')
      ?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key === 'Tab' && dialog.current) {
        const controls = Array.from(
          dialog.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled])',
          ),
        ).filter((node) => node.offsetParent !== null)
        const first = controls[0],
          last = controls.at(-1)
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previousFocus?.focus()
    }
  }, [open])
  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      const form = new FormData()
      form.set('file', file)
      form.set(
        '_payload',
        JSON.stringify({
          alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
        }),
      )
      const response = await fetch('/api/media', { method: 'POST', body: form })
      const result = await response.json()
      if (!response.ok)
        throw new Error(result.errors?.[0]?.message || '업로드에 실패했습니다.')
      onChange(result.doc)
      setOpen(false)
      setRefresh((value) => value + 1)
    } catch (error) {
      setError(
        error instanceof Error ? error.message : '업로드에 실패했습니다.',
      )
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }
  return (
    <>
      <button
        type="button"
        className="editor-media-select"
        ref={trigger}
        onClick={() => {
          setOpen(true)
          setPage(1)
        }}
      >
        {value ? (
          value.mimeType?.startsWith('video/') ? (
            <span>영상 파일</span>
          ) : (
            <Image
              width={480}
              height={320}
              sizes="240px"
              src={mediaSrc(value)}
              alt={value.alt}
            />
          )
        ) : (
          <ImagePlus size={24} />
        )}
        <span>{value?.alt || '이미지 선택·업로드'}</span>
      </button>
      {value && (
        <button
          type="button"
          className="editor-small-button"
          onClick={() => onChange(null)}
        >
          미디어 제거
        </button>
      )}
      {open &&
        createPortal(
          <div
            className="editor-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !uploading)
                setOpen(false)
            }}
          >
            <div
              className="editor-media-dialog"
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="editor-media-title"
            >
              <header>
                <div>
                  <span className="editor-overline">MEDIA LIBRARY</span>
                  <h2 id="editor-media-title">이미지와 영상 선택</h2>
                </div>
                <button
                  type="button"
                  aria-label="미디어 선택 닫기"
                  disabled={uploading}
                  onClick={() => setOpen(false)}
                >
                  <X size={20} />
                </button>
              </header>
              <div className="editor-media-tools">
                <label>
                  <Search size={16} />
                  <input
                    type="search"
                    placeholder="미디어 검색"
                    aria-label="미디어 검색"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setPage(1)
                    }}
                  />
                </label>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInput.current?.click()}
                >
                  <Upload size={16} />
                  {uploading ? '업로드 중…' : '파일 업로드'}
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,video/mp4"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void upload(file)
                  }}
                />
              </div>
              {error && (
                <p className="editor-error" role="alert">
                  {error}
                </p>
              )}
              <div
                className="editor-media-grid"
                aria-busy={loading || uploading}
              >
                {items.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    disabled={uploading}
                    aria-label={`${item.alt} 선택`}
                    onClick={() => {
                      onChange(item)
                      setOpen(false)
                    }}
                  >
                    {item.mimeType?.startsWith('video/') ? (
                      <div className="editor-video-thumb">영상</div>
                    ) : (
                      <Image
                        width={480}
                        height={320}
                        sizes="240px"
                        src={mediaSrc(item)}
                        alt={item.alt}
                        loading="lazy"
                      />
                    )}
                    <span>{item.alt}</span>
                  </button>
                ))}
              </div>
              {loading ? (
                <p className="editor-empty">미디어를 불러오는 중…</p>
              ) : items.length === 0 ? (
                <p className="editor-empty">
                  아직 미디어가 없습니다. 파일을 업로드해보세요.
                </p>
              ) : null}
              {hasMore && (
                <button
                  type="button"
                  className="editor-more"
                  disabled={loading}
                  onClick={() => setPage((value) => value + 1)}
                >
                  더 보기
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
