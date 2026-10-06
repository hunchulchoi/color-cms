'use client'

import { useEffect, useState } from 'react'

export function PreviewFrame({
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
        const publicBodyStyle = html.body.getAttribute('style')
        if (publicBodyStyle)
          frameDocument.body.setAttribute('style', publicBodyStyle)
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
