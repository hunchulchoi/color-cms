import { ImageResponse } from 'next/og'
import { findQuizResult } from '@/lib/content'
export const runtime = 'nodejs'
export const alt = '나의 컬러 결과'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export default async function Image({
  params,
}: {
  params: Promise<{ quiz: string; q1: string; q2: string }>
}) {
  const p = await params
  const result = await findQuizResult(p.quiz, p.q1, p.q2)
  const hex = result?.resultColor.colorCode.hex || '#E9E5DD'
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#f7f5f0',
        display: 'flex',
        padding: 48,
        gap: 56,
      }}
    >
      <div
        style={{
          display: 'flex',
          width: 530,
          background: hex,
          borderRadius: 4,
          alignItems: 'flex-end',
          padding: 36,
          fontSize: 46,
        }}
      >
        {hex}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flex: 1,
        }}
      >
        <span style={{ fontSize: 24, letterSpacing: 4 }}>COLOR ARCHIVE</span>
        <span style={{ fontSize: 64, marginTop: 48 }}>YOUR COLOR</span>
        <span style={{ fontSize: 30, marginTop: 28 }}>{hex}</span>
      </div>
    </div>,
    size,
  )
}
