import Link from 'next/link'
import type { Page } from '@/payload-types'
export function StoryCard({ page, index = 0 }: { page: Page; index?: number }) {
  const hero = page.blocks?.find((block) => block.blockType === 'hero')
  const colors = ['#A8B3A0', '#D9A38F', '#E8CF99', '#859BA9', '#B6AEC0']
  return (
    <Link className="story-card" href={`/pages/${page.slug}`}>
      <div
        className="story-visual"
        style={{
          backgroundColor:
            hero?.backgroundColor || colors[index % colors.length],
        }}
      >
        <span>JOURNAL / {String(index + 1).padStart(2, '0')}</span>
        <div aria-hidden="true" className={`story-shape shape-${index % 3}`} />
        <span className="story-visual-title">{page.title}</span>
      </div>
      <span className="story-category">{page.category || '색의 이야기'}</span>
      <h3>{page.title}</h3>
      {hero?.subtitle && <p>{hero.subtitle}</p>}
    </Link>
  )
}
