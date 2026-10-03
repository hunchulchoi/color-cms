'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PreviewFrame } from './PreviewFrame'
import './page-version.css'

function VersionPreview({
  children,
  title,
}: {
  children: React.ReactNode
  title: string
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [document, setDocument] = useState<Document>()
  return (
    <iframe
      ref={frame}
      title={title}
      sandbox="allow-same-origin"
      className="page-version-preview"
      srcDoc={
        '<!DOCTYPE html><html lang="ko"><head></head><body><div id="preview-root"></div></body></html>'
      }
      onLoad={() => setDocument(frame.current?.contentDocument || undefined)}
    >
      {document &&
        createPortal(
          <PreviewFrame document={document}>{children}</PreviewFrame>,
          document.getElementById('preview-root')!,
        )}
    </iframe>
  )
}

export function PageVersionDetails({
  pageID,
  versionID,
  date,
  status,
  canRestore,
  current,
  selected,
}: {
  pageID: number
  versionID: number
  date: string
  status: string
  canRestore: boolean
  current: React.ReactNode
  selected: React.ReactNode
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const restore = async () => {
    if (
      busy ||
      !window.confirm(
        `${date} 버전의 내용을 초안으로 복원할까요?\n공개 페이지는 그대로 유지됩니다. 복원한 내용은 편집기에서 확인 후 발행하세요.`,
      )
    )
      return
    setBusy(true)
    setError('')
    try {
      const response = await fetch(
        `/api/pages/versions/${versionID}?draft=true`,
        { method: 'POST' },
      )
      const result = await response.json()
      if (!response.ok)
        throw new Error(
          result.error || result.errors?.[0]?.message || '복원하지 못했습니다.',
        )
      router.push(`/admin/collections/pages/${pageID}`)
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : '복원하지 못했습니다.')
      setBusy(false)
    }
  }
  return (
    <main className="page-version-details">
      <nav aria-label="변경 이력 경로">
        <Link href={`/admin/collections/pages/${pageID}`}>시각 편집</Link>
        <span> / </span>
        <Link href={`/admin/collections/pages/${pageID}/versions`}>
          변경 이력
        </Link>
        <span> / {date}</span>
      </nav>
      <header>
        <div>
          <h1>버전 비교</h1>
          <p>
            {date} · {status}
          </p>
        </div>
        {canRestore && (
          <button type="button" disabled={busy} onClick={() => void restore()}>
            {busy ? '복원 중…' : '이 버전을 초안으로 복원'}
          </button>
        )}
      </header>
      <p>
        복원하면 편집용 초안이 만들어집니다. 현재 공개 페이지는 유지되며, 발행
        버튼을 눌러야 공개 내용이 바뀝니다.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="page-version-comparison">
        <section>
          <h2>현재 편집 내용</h2>
          <VersionPreview title="현재 편집 내용 미리보기">
            {current}
          </VersionPreview>
        </section>
        <section>
          <h2>선택한 버전 · {date}</h2>
          <VersionPreview title="선택한 버전 미리보기">
            {selected}
          </VersionPreview>
        </section>
      </div>
    </main>
  )
}
