import Link from 'next/link'
import type { Dictionary } from '@/payload-types'
export type ColorSummary = Pick<
  Dictionary,
  'id' | 'slug' | 'term' | 'summary' | 'colorCode'
>
export function ColorCard({
  color,
  index = 0,
}: {
  color: ColorSummary
  index?: number
}) {
  return (
    <Link href={`/dictionary/${color.slug}`} className="color-card">
      <div
        className="color-card-swatch"
        style={{ backgroundColor: color.colorCode.hex }}
      >
        <span className="swatch-number">
          No. {String(index + 1).padStart(2, '0')}
        </span>
        <span className="swatch-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
      <div className="color-card-meta">
        <h3>{color.term}</h3>
        <span>{color.colorCode.hex}</span>
      </div>
      <p>{color.summary}</p>
    </Link>
  )
}
