import type { Dictionary } from '@/payload-types'
export function Outlinks({ links }: { links: Dictionary['relatedLinks'] }) {
  if (!links?.length) return null
  return (
    <section className="related-links">
      <div className="section-top">
        <div>
          <span className="eyebrow">READ FURTHER</span>
          <h2>함께 읽는 자료</h2>
        </div>
      </div>
      <div className="outlink-grid">
        {links.map((link, index) => (
          <a
            key={link.id || index}
            className="outlink-card"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{link.sourceName || '관련 자료'}</span>
            <h3>{link.title}</h3>
            <span className="outlink-footer">
              새 창에서 읽기 <span aria-hidden="true">↗</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
