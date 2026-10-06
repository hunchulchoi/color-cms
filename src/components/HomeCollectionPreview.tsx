'use client'
import { useEffect, useState } from 'react'
import type {
  HomeCollectionData,
  HomeCollectionSettings,
} from '@/lib/visual/home'
import { HomeCollection } from './HomeSections'
export function HomeCollectionPreview({
  settings,
}: {
  settings: HomeCollectionSettings
}) {
  const [result, setResult] = useState<{
    key: string
    data?: HomeCollectionData
    error?: string
  }>()
  const key = JSON.stringify({
    kind: settings.kind,
    mode: settings.mode,
    selectedIDs: settings.selectedIDs,
    category: settings.category,
    sort: settings.sort,
    count: settings.count,
    showCounts: settings.showCounts,
  })
  useEffect(() => {
    if (settings.visible === 'hide') return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetch('/api/home-collection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: key,
        signal: controller.signal,
        cache: 'no-store',
      })
        .then(async (response) => {
          if (!response.ok)
            throw new Error(
              '홈 추천 목록을 불러오지 못했습니다. 설정을 확인한 뒤 다시 시도하세요.',
            )
          return response.json() as Promise<HomeCollectionData>
        })
        .then((data) => {
          if (!controller.signal.aborted) setResult({ key, data })
        })
        .catch((cause) => {
          if (!controller.signal.aborted)
            setResult({
              key,
              error:
                cause instanceof Error ? cause.message : '콘텐츠 조회 오류',
            })
        })
    }, 200)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, settings.visible])
  return (
    <HomeCollection
      settings={settings}
      data={result?.key === key ? result.data : undefined}
      error={result?.key === key ? result.error : ''}
      preview
    />
  )
}
