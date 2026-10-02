import Image from 'next/image'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Page } from '@/payload-types'
import { mediaObject, mediaSrc } from '@/lib/media'
function embedURL(value: string): string | null {
  try {
    const url = new URL(value)
    const id =
      url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : ['youtube.com', 'www.youtube.com'].includes(url.hostname)
          ? url.searchParams.get('v') ||
            (url.pathname.startsWith('/embed/')
              ? url.pathname.split('/')[2]
              : null)
          : null
    if (id && /^[a-zA-Z0-9_-]+$/.test(id))
      return `https://www.youtube-nocookie.com/embed/${id}`
    if (
      ['vimeo.com', 'www.vimeo.com'].includes(url.hostname) &&
      /^\/\d+$/.test(url.pathname)
    )
      return `https://player.vimeo.com/video${url.pathname}`
  } catch {
    return null
  }
  return null
}
export function PageBlocks({ blocks }: { blocks: Page['blocks'] }) {
  return (
    <div className="page-blocks">
      {blocks?.map((block, index) => {
        const key = block.id || index
        switch (block.blockType) {
          case 'hero': {
            const image = mediaObject(block.image)
            return (
              <section
                key={key}
                className="content-hero"
                style={{ backgroundColor: block.backgroundColor || '#E8E7DE' }}
              >
                <div>
                  <span className="eyebrow">COLOR ARCHIVE JOURNAL</span>
                  <h2>{block.headline}</h2>
                  {block.subtitle && <p>{block.subtitle}</p>}
                </div>
                {image && (
                  <Image
                    src={mediaSrc(image)}
                    alt={image.alt}
                    width={image.width || 800}
                    height={image.height || 600}
                  />
                )}
              </section>
            )
          }
          case 'richText':
            return (
              <section className="prose" key={key}>
                <RichText data={block.content} />
              </section>
            )
          case 'mediaBlock': {
            const embed = block.videoURL ? embedURL(block.videoURL) : null
            return (
              <figure key={key} className="content-media">
                <div className="content-media-grid">
                  {block.images?.map((item, itemIndex) => {
                    const media = mediaObject(item.media)
                    return media ? (
                      media.mimeType?.startsWith('video/') ? (
                        <video
                          key={item.id || itemIndex}
                          src={mediaSrc(media)}
                          controls
                          preload="metadata"
                          aria-label={media.alt}
                        />
                      ) : (
                        <Image
                          key={item.id || itemIndex}
                          src={mediaSrc(media)}
                          alt={media.alt}
                          width={media.width || 800}
                          height={media.height || 600}
                        />
                      )
                    ) : null
                  })}
                </div>
                {embed && (
                  <iframe
                    src={embed}
                    title={block.caption || '관련 영상'}
                    loading="lazy"
                    allow="fullscreen; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            )
          }
          case 'outlink':
            return (
              <a
                key={key}
                href={block.url}
                target="_blank"
                rel="noopener noreferrer"
                className="content-outlink"
              >
                <div>
                  <h2>{block.title}</h2>
                  {block.description && <p>{block.description}</p>}
                </div>
                <span aria-label="새 창으로 열기">↗</span>
              </a>
            )
        }
      })}
    </div>
  )
}
