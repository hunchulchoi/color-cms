import { ImageResponse } from 'next/og'
export const alt = '색의 기록 — 컬러와 문화의 이야기를 담는 공간'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const runtime = 'nodejs'
export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#f7f5f0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 72,
      }}
    >
      <span style={{ fontSize: 28, letterSpacing: 6, color: '#728166' }}>
        COLOR ARCHIVE
      </span>
      <span
        style={{ fontSize: 88, fontWeight: 600, color: '#292d28', marginTop: 32 }}
      >
        색의 기록
      </span>
      <span style={{ fontSize: 32, color: '#6b7563', marginTop: 28 }}>
        컬러와 문화의 이야기를 담는 공간
      </span>
      <div style={{ display: 'flex', gap: 20, marginTop: 56 }}>
        {['#A8B3A0', '#E8CF99', '#D9A38F', '#859BA9', '#B6AEC0'].map((hex) => (
          <div
            key={hex}
            style={{ width: 88, height: 88, background: hex, borderRadius: 4 }}
          />
        ))}
      </div>
    </div>,
    { ...size },
  )
}
