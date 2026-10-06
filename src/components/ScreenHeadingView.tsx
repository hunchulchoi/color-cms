import NextImage from 'next/image'
import { mediaSrc } from '@/lib/media'
import type { ScreenHeading } from '@/lib/screen-heading'

export function ScreenHeadingView({
  headline,
  subtitle,
  eyebrow,
  indexLabel,
  image,
  backgroundColor,
  textColor,
}: ScreenHeading) {
  return (
    <header
      className="page-heading managed-screen-heading"
      style={{ backgroundColor, color: textColor }}
    >
      <span className="eyebrow">{eyebrow}</span>
      <h1>{headline}</h1>
      <p style={{ whiteSpace: 'pre-line' }}>{subtitle}</p>
      {indexLabel && <span className="page-index">{indexLabel}</span>}
      {image && (
        <NextImage
          className="screen-banner"
          src={mediaSrc(image)}
          alt={image.alt}
          width={image.width || 1200}
          height={image.height || 600}
          sizes="(max-width:700px) 100vw, 1100px"
        />
      )}
    </header>
  )
}
