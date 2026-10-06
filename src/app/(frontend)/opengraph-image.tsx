import { ImageResponse } from 'next/og'
import { getSiteSettings } from '@/lib/site'
import { mediaObject } from '@/lib/media'
import sharp from 'sharp'
export const alt = '사이트 공유 이미지'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export default async function OgImage() {
  const site = await getSiteSettings()
  const image = mediaObject(site.seo.ogImage)
  if (image?.url) {
    const publicBase =
      process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100'
    const publicURL = new URL(image.url, publicBase)
    const source =
      publicURL.origin === new URL(publicBase).origin
        ? new URL(
            `${publicURL.pathname}${publicURL.search}`,
            process.env.INTERNAL_SERVER_URL || publicBase,
          )
        : publicURL
    try {
      const response = await fetch(source, {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) throw new Error('공유 이미지를 불러오지 못했습니다.')
      const png = await sharp(Buffer.from(await response.arrayBuffer()))
        .resize(size.width, size.height, { fit: 'cover' })
        .png()
        .toBuffer()
      return new Response(new Uint8Array(png), {
        headers: { 'Content-Type': contentType, 'Cache-Control': 'no-cache' },
      })
    } catch {
      // Preserve a usable share card if a media source is temporarily unavailable.
    }
  }
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: site.theme.backgroundColor,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 72,
      }}
    >
      <span
        style={{
          fontSize: 28,
          letterSpacing: 6,
          color: site.theme.accentColor,
        }}
      >
        {site.subName}
      </span>
      <span
        style={{
          fontSize: 88,
          fontWeight: 600,
          color: site.theme.textColor,
          marginTop: 32,
        }}
      >
        {site.siteName}
      </span>
      <span
        style={{ fontSize: 32, color: site.theme.accentColor, marginTop: 28 }}
      >
        {site.seo.metaDescription || site.description}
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
