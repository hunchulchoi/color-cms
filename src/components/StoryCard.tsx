import Link from 'next/link'
import Image from 'next/image'
import type { Page } from '@/payload-types'
import type { VisualData } from '@/lib/visual/types'
import { pagePublicPath, pageCategoryTitle } from '@/lib/page-model'
import { mediaObject, mediaSrc } from '@/lib/media'
export function StoryCard({ page, index = 0 }: { page: Page; index?: number }) {
  const hero = page.blocks?.find((block) => block.blockType === 'hero')
  const visualHero = (
    page.visualContent as unknown as VisualData | null
  )?.content.find((item) => item.type === 'Hero')
  const colors = ['#A8B3A0', '#D9A38F', '#E8CF99', '#859BA9', '#B6AEC0']
  const cover = mediaObject(page.featuredImage)
  return (
    <Link className="story-card" href={pagePublicPath(page)}>
      <div
        className="story-visual"
        style={{
          backgroundColor:
            (visualHero?.type === 'Hero'
              ? visualHero.props.backgroundColor
              : hero?.backgroundColor) || colors[index % colors.length],
        }}
      >
        {cover && (
          <Image
            src={mediaSrc(cover)}
            alt={cover.alt}
            fill
            sizes="(max-width: 700px) 100vw, 33vw"
            style={{ objectFit: 'cover' }}
          />
        )}
        <span>JOURNAL / {String(index + 1).padStart(2, '0')}</span>
        {!cover && (
          <div
            aria-hidden="true"
            className={`story-shape shape-${index % 3}`}
          />
        )}
        <span className="story-visual-title">{page.title}</span>
      </div>
      <span className="story-category">
        {pageCategoryTitle(page) || '색의 이야기'}
      </span>
      <h3>{page.title}</h3>
      {(visualHero?.type === 'Hero'
        ? visualHero.props.subtitle
        : hero?.subtitle) && (
        <p>
          {visualHero?.type === 'Hero'
            ? visualHero.props.subtitle
            : hero?.subtitle}
        </p>
      )}
    </Link>
  )
}
