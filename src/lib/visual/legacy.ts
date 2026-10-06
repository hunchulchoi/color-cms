import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { Page } from '@/payload-types'
import { mediaObject } from '@/lib/media'
import { createVisualConfig } from './config'
import type { VisualData, PageSettings } from './types'
import { pageTypeFromDocument } from '../page-model'

export function settingsFromPage(page?: Partial<Page> | null): PageSettings {
  return {
    title: page?.title || '',
    slug: page?.slug || '',
    category: page?.category || '',
    layoutType: page?.layoutType || 'layout-hero-grid',
    tags: page?.tags?.map((item) => item.tag).join(', ') || '',
    metaTitle: page?.seo?.metaTitle || '',
    metaDescription: page?.seo?.metaDescription || '',
    featuredImage: mediaObject(page?.featuredImage),
    ogImage: mediaObject(page?.seo?.ogImage),
    pageType: page ? pageTypeFromDocument(page) : 'page',
    systemKey: page?.systemKey || '',
    postCategory: String(
      typeof page?.postCategory === 'object' && page.postCategory
        ? page.postCategory.id
        : page?.postCategory || '',
    ),
  }
}

export function visualDataFromPage(page?: Partial<Page> | null): VisualData {
  const root = { props: settingsFromPage(page) }
  if (page?.visualContent)
    return { ...(page.visualContent as unknown as VisualData), root }
  const config = createVisualConfig()
  const content: VisualData['content'] = (page?.blocks || []).map(
    (block, index) => {
      const id = block.id || `legacy-${index}`
      switch (block.blockType) {
        case 'hero':
          return {
            type: 'Hero',
            props: {
              ...config.components.Hero.defaultProps!,
              id,
              headline: block.headline,
              subtitle: block.subtitle || '',
              backgroundColor: block.backgroundColor || '#E8E7DE',
              image: mediaObject(block.image),
            },
          }
        case 'richText':
          return {
            type: 'Body',
            props: {
              ...config.components.Body.defaultProps!,
              id,
              content: convertLexicalToHTML({
                data: block.content,
                disableContainer: true,
              }),
            },
          }
        case 'mediaBlock':
          return {
            type: 'Gallery',
            props: {
              id,
              images: (block.images || []).map((item) => ({
                media: mediaObject(item.media),
              })),
              videoURL: block.videoURL || '',
              caption: block.caption || '',
            },
          }
        case 'outlink':
          return {
            type: 'Link',
            props: {
              ...config.components.Link.defaultProps!,
              id,
              title: block.title,
              url: block.url,
              description: block.description || '',
            },
          }
      }
    },
  ) as VisualData['content']
  return { root, content }
}
