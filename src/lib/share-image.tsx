import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Media } from '@/payload-types'
let font: Promise<Buffer> | undefined
export type ShareCard = {
  hex: string
  term: string
  title: string
  message: string
  image?: Media | null
}
const short = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value
async function cardImage(image: Media | null | undefined) {
  if (!image?.url) return undefined
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100'
  const url = new URL(image.url, base)
  const source =
    url.origin === new URL(base).origin
      ? new URL(
          `${url.pathname}${url.search}`,
          process.env.INTERNAL_SERVER_URL || base,
        )
      : url
  try {
    const response = await fetch(source, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return undefined
    const buffer = await sharp(Buffer.from(await response.arrayBuffer()))
      .resize(450, 534, { fit: 'cover' })
      .png()
      .toBuffer()
    return `data:image/png;base64,${buffer.toString('base64')}`
  } catch {
    return undefined
  }
}
export async function shareImage({
  hex,
  term,
  title,
  message,
  image,
}: ShareCard) {
  font ??= readFile(join(process.cwd(), 'public/fonts/NanumGothic-Regular.ttf'))
  const [fontData, source] = await Promise.all([font, cardImage(image)])
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#f7f5f0',
        display: 'flex',
        padding: 48,
        gap: 48,
        fontFamily: 'Nanum Gothic',
        color: '#292D28',
      }}
    >
      <div
        style={{
          display: 'flex',
          position: 'relative',
          width: 450,
          height: 534,
          background: hex,
          borderRadius: 4,
          alignItems: 'flex-end',
          padding: 28,
        }}
      >
        {source && (
          // ImageResponse uses Satori, which requires a native img with embedded image bytes.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            src={source}
            width={450}
            height={534}
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
        )}
        <span
          style={{
            display: 'flex',
            background: '#f7f5f0',
            padding: '12px 20px',
            fontSize: 32,
          }}
        >
          {hex}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flex: 1,
        }}
      >
        <span style={{ fontSize: 24, lineHeight: 1.5 }}>
          {short(title, 120)}
        </span>
        <span style={{ fontSize: 56, lineHeight: 1.3, marginTop: 28 }}>
          {short(term, 40)}
        </span>
        <span
          style={{
            fontSize: 28,
            lineHeight: 1.6,
            marginTop: 24,
            whiteSpace: 'pre-wrap',
          }}
        >
          {short(message, 120)}
        </span>
        <span style={{ fontSize: 24, marginTop: 28 }}>{hex}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Nanum Gothic', data: fontData, style: 'normal', weight: 400 },
      ],
    },
  )
}
