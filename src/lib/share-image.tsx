import { ImageResponse } from 'next/og'
export function shareImage(hex: string) {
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
    { width: 1200, height: 630 },
  )
}
