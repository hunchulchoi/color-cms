'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Puck, createUsePuck, type Field } from '@puckeditor/core'
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  History,
  Redo2,
  Save,
  Settings2,
  Undo2,
} from 'lucide-react'
import type { Media } from '@/payload-types'
import { createVisualConfig } from '@/lib/visual/config'
import type { VisualConfig, VisualData } from '@/lib/visual/types'
import { MediaField } from './MediaField'
import '@puckeditor/core/puck.css'
import './page-editor.css'

const media: Field<Media | null> = {
  type: 'custom',
  render: ({ value, onChange }) => (
    <MediaField value={value} onChange={onChange} />
  ),
}
const color: Field<string> = {
  type: 'custom',
  render: ({ value, onChange, field }) => (
    <label className="editor-color-field">
      <span>{field.label}</span>
      <div>
        <input
          type="color"
          aria-label={`${field.label} 선택`}
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          type="text"
          aria-label={field.label}
          value={value}
          maxLength={7}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </label>
  ),
}
const config = createVisualConfig(media, color)
const useEditor = createUsePuck<VisualConfig>()
const dictionary = {
  'header-publish': '발행',
  'header-undo': '실행 취소',
  'header-redo': '다시 실행',
  'header-toggle-leftsidebar': '요소 패널 열기',
  'header-toggle-rightsidebar': '속성 패널 열기',
  'header-toggle-menubar': '메뉴 열기',
  'action-selectparent': '상위 요소 선택',
  'action-duplicate': '복제',
  'action-delete': '삭제',
  'label-page': '페이지 설정',
  'label-component': '요소',
  'outline-empty': '추가한 요소가 없습니다',
  'outline-item-collapse': '접기',
  'outline-item-expand': '펼치기',
  'outline-header-title': '페이지 구성',
  'outline-header-collapseall': '모두 접기',
  'outline-item-duplicate': '복제',
  'outline-item-delete': '삭제',
  'drawer-category-collapse': '{title} 접기',
  'drawer-category-expand': '{title} 펼치기',
  'drawer-category-other': '기타',
  'field-arrayitem-summary': '항목 {index}',
  'field-arrayitem-duplicate': '복제',
  'field-arrayitem-delete': '삭제',
  'field-readonly': '읽기 전용',
  'field-richtext-bold': '굵게',
  'field-richtext-italic': '기울임',
  'field-richtext-underline': '밑줄',
  'field-richtext-strikethrough': '취소선',
  'field-richtext-blockquote': '인용',
  'field-richtext-code-inline': '코드',
  'field-richtext-code-block': '코드 블록',
  'field-richtext-list-bullet': '글머리 목록',
  'field-richtext-list-ordered': '번호 목록',
  'field-richtext-horizontalrule': '구분선',
  'field-richtext-align-left': '왼쪽 정렬',
  'field-richtext-align-center': '가운데 정렬',
  'field-richtext-align-right': '오른쪽 정렬',
  'field-richtext-align-justify': '양쪽 정렬',
  'field-richtext-select': '서식 선택',
  'field-richtext-headingselect-1': '제목 1',
  'field-richtext-headingselect-2': '제목 2',
  'field-richtext-headingselect-3': '제목 3',
  'field-richtext-headingselect-4': '제목 4',
  'field-richtext-headingselect-5': '제목 5',
  'field-richtext-headingselect-6': '제목 6',
  'field-richtext-alignselect-left': '왼쪽',
  'field-richtext-alignselect-center': '가운데',
  'field-richtext-alignselect-right': '오른쪽',
  'field-richtext-alignselect-justify': '양쪽',
  'field-richtext-listselect-bullet': '글머리 목록',
  'field-richtext-listselect-ordered': '번호 목록',
  'viewport-zoom-in': '확대',
  'viewport-zoom-out': '축소',
  'viewport-zoom-auto': '{zoom}% (자동)',
  'viewport-toggle-menu': '화면 크기 선택',
  'viewport-switch': '{label} 보기',
  'viewport-switch-default': '화면 크기 변경',
  'plugin-blocks': '요소',
  'plugin-outline': '페이지 구성',
  'plugin-fields': '속성',
  'plugin-components': '요소 추가',
  'layout-maximize': '넓게 보기',
}

function PreviewFrame({
  children,
  document: frameDocument,
}: {
  children: React.ReactNode
  document?: Document
}) {
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!frameDocument) return
    const controller = new AbortController()
    const links: HTMLLinkElement[] = []
    frameDocument.documentElement.lang = 'ko'
    void (async () => {
      try {
        const response = await fetch('/', { signal: controller.signal })
        if (!response.ok) throw new Error('style-source')
        const html = new DOMParser().parseFromString(
          await response.text(),
          'text/html',
        )
        const sources = Array.from(
          html.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
        )
          .map((link) => link.getAttribute('href'))
          .filter((href): href is string => Boolean(href))
        if (!sources.length) throw new Error('styles-missing')
        await Promise.all(
          sources.map(
            (href) =>
              new Promise<void>((resolve, reject) => {
                const link = frameDocument.createElement('link')
                link.rel = 'stylesheet'
                link.href = href
                link.onload = () => resolve()
                link.onerror = () => reject(new Error('style-load'))
                links.push(link)
                frameDocument.head.appendChild(link)
              }),
          ),
        )
        if (!controller.signal.aborted) setReady(true)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    })()
    return () => {
      controller.abort()
      links.forEach((link) => link.remove())
    }
  }, [frameDocument])
  return (
    <>
      {!ready && (
        <div style={{ padding: 40, fontFamily: 'sans-serif' }} role="status">
          {failed
            ? '미리보기 스타일을 불러오지 못했습니다. 화면을 새로고침해주세요.'
            : '페이지 미리보기를 준비하고 있습니다…'}
        </div>
      )}
      <div style={{ visibility: ready ? 'visible' : 'hidden' }}>{children}</div>
    </>
  )
}

type EditorProps = {
  initialData: VisualData
  id?: number
  updatedAt?: string
  status: 'draft' | 'published'
}
type HeaderProps = {
  id?: number
  status: string
  dirty: boolean
  busy: boolean
  message: string
  error: boolean
  onSave: (data: VisualData, status: 'draft' | 'published') => Promise<void>
  onDuplicate: () => Promise<void>
}

function EditorHeader({
  id,
  status,
  dirty,
  busy,
  message,
  error,
  onSave,
  onDuplicate,
}: HeaderProps) {
  const editor = useEditor((state) => state)
  const data = editor.appState.data
  const settings = data.root.props
  const save = useCallback(() => {
    if (!busy) void onSave(data, 'draft')
  }, [busy, data, onSave])
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [save])
  const leave = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      dirty &&
      !window.confirm('저장하지 않은 변경이 있습니다. 이 화면을 나갈까요?')
    )
      event.preventDefault()
  }
  return (
    <header className="editor-topbar">
      <div className="editor-title-group">
        <Link
          href="/admin/collections/pages"
          onClick={leave}
          className="editor-back"
          aria-label="페이지 목록으로"
        >
          <ArrowLeft size={19} />
        </Link>
        <div>
          <span className="editor-overline">COLOR ARCHIVE / PAGE STUDIO</span>
          <h1>
            {settings?.title || '새 페이지'}
            <span className="editor-status">
              {status === 'published' ? '발행됨' : '초안'}
            </span>
          </h1>
        </div>
      </div>
      <div className="editor-history">
        <button
          type="button"
          aria-label="페이지 설정"
          title="페이지 설정"
          disabled={busy}
          onClick={() =>
            editor.dispatch({ type: 'setUi', ui: { itemSelector: null } })
          }
        >
          <Settings2 size={18} />
        </button>
        <button
          type="button"
          aria-label="실행 취소"
          title="실행 취소"
          disabled={busy || !editor.history.hasPast}
          onClick={() => editor.history.back()}
        >
          <Undo2 size={18} />
        </button>
        <button
          type="button"
          aria-label="다시 실행"
          title="다시 실행"
          disabled={busy || !editor.history.hasFuture}
          onClick={() => editor.history.forward()}
        >
          <Redo2 size={18} />
        </button>
      </div>
      <div
        className="editor-save-feedback"
        role={error ? 'alert' : 'status'}
        data-error={error}
      >
        {message || (dirty ? '저장하지 않은 변경' : '모든 변경이 저장됨')}
      </div>
      <div className="editor-actions">
        {id && (
          <>
            <button
              type="button"
              title={dirty ? '먼저 변경 내용을 저장하세요' : '페이지 복제'}
              aria-label="페이지 복제"
              disabled={busy || dirty}
              onClick={() => void onDuplicate()}
            >
              <Copy size={16} />
            </button>
            <a
              href={`/admin/collections/pages/${id}/versions`}
              onClick={leave}
              aria-label="변경 이력"
              title="변경 이력"
            >
              <History size={17} />
            </a>
            {status === 'published' && (
              <a
                href={`/pages/${settings?.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="공개 페이지 보기"
                title="공개 페이지 보기"
              >
                <ExternalLink size={17} />
              </a>
            )}
          </>
        )}
        <button
          type="button"
          className="editor-save"
          disabled={busy}
          onClick={save}
        >
          <Save size={15} />
          초안 저장
        </button>
        <button
          type="button"
          className="editor-publish"
          disabled={busy}
          onClick={() => void onSave(data, 'published')}
        >
          {busy ? '저장 중…' : '발행'}
        </button>
      </div>
    </header>
  )
}

export function PageEditor({
  initialData,
  id,
  updatedAt,
  status: initialStatus,
}: EditorProps) {
  const router = useRouter()
  const version = useRef(updatedAt)
  const baseline = useRef(JSON.stringify(initialData))
  const latest = useRef(initialData)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState(initialStatus)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  useEffect(() => {
    if (!dirty) return
    const listener = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', listener)
    return () => window.removeEventListener('beforeunload', listener)
  }, [dirty])
  const save = useCallback(
    async (data: VisualData, nextStatus: 'draft' | 'published') => {
      setBusy(true)
      setMessage('')
      setError(false)
      const snapshot = JSON.stringify(data)
      try {
        const response = await fetch('/api/pages/visual-save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            updatedAt: version.current,
            data,
            status: nextStatus,
          }),
        })
        const result = await response.json()
        if (!response.ok)
          throw new Error(
            result.error ||
              result.errors?.[0]?.message ||
              '저장하지 못했습니다. 다시 시도해주세요.',
          )
        version.current = result.updatedAt
        baseline.current = snapshot
        setDirty(JSON.stringify(latest.current) !== snapshot)
        setStatus(nextStatus)
        setMessage(
          nextStatus === 'published' ? '발행했습니다' : '초안을 저장했습니다',
        )
        if (!id) router.replace(`/admin/collections/pages/${result.id}`)
      } catch (error) {
        setError(true)
        setMessage(
          error instanceof Error ? error.message : '저장하지 못했습니다.',
        )
      } finally {
        setBusy(false)
      }
    },
    [id, router],
  )
  const duplicate = useCallback(async () => {
    if (!id) return
    setBusy(true)
    setError(false)
    try {
      const response = await fetch(`/api/pages/${id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      const result = await response.json()
      if (!response.ok)
        throw new Error(result.errors?.[0]?.message || '복제하지 못했습니다.')
      router.push(`/admin/collections/pages/${result.doc.id}`)
    } catch (error) {
      setError(true)
      setMessage(
        error instanceof Error ? error.message : '복제하지 못했습니다.',
      )
    } finally {
      setBusy(false)
    }
  }, [id, router])
  return (
    <div className="page-studio" data-busy={busy}>
      <div inert={busy}>
        <Puck
          config={config}
          data={initialData}
          height="calc(100dvh - 28px)"
          dictionary={dictionary}
          iframe={{
            enabled: true,
            syncHostStyles: false,
            waitForStyles: false,
          }}
          viewports={[
            { width: 1280, icon: 'Monitor', label: 'PC' },
            { width: 768, icon: 'Tablet', label: '태블릿' },
            { width: 375, icon: 'Smartphone', label: '모바일' },
          ]}
          onChange={(data) => {
            latest.current = data
            setDirty(JSON.stringify(data) !== baseline.current)
            setMessage('')
            setError(false)
          }}
          overrides={{
            header: () => (
              <EditorHeader
                id={id}
                status={status}
                dirty={dirty}
                busy={busy}
                message={message}
                error={error}
                onSave={save}
                onDuplicate={duplicate}
              />
            ),
            iframe: PreviewFrame,
          }}
        />
      </div>
      <div className="editor-footer-hint">
        요소를 끌어 페이지에 추가하거나, 화면의 텍스트를 클릭해 수정하세요.
        <span>⌘ / Ctrl + S · 초안 저장</span>
      </div>
    </div>
  )
}
