import type { Config, Data, Slot } from '@puckeditor/core'
import type { Media, Page } from '@/payload-types'
import type { PageType, SystemPageKey } from '../page-model'
import type { FeatureSettings } from './features'
import type { ScreenHeading } from '../screen-heading'
import type { HomeComponents } from './home'

export type PageSettings = {
  title: string
  slug: string
  category: string
  layoutType: Page['layoutType']
  tags: string
  metaTitle: string
  metaDescription: string
  pageType?: PageType
  systemKey?: SystemPageKey | ''
  postCategory?: string
  featuredImage: Media | null
  ogImage: Media | null
}

export type VisualComponents = HomeComponents & {
  ScreenHeading: ScreenHeading
  Hero: {
    headline: string
    subtitle: string
    eyebrow: string
    backgroundColor: string
    textColor: string
    image: Media | null
    align: 'left' | 'center' | 'right'
    padding: number
    headlineSize: number
  }
  Body: {
    content: string
    textColor: string
    backgroundColor: string
    fontSize: number
    padding: number
  }
  Image: {
    media: Media | null
    caption: string
    height: number
    fit: 'cover' | 'contain'
    radius: number
  }
  Gallery: {
    images: { media: Media | null }[]
    videoURL: string
    caption: string
  }
  Link: {
    title: string
    url: string
    description: string
    backgroundColor: string
    textColor: string
    padding: number
  }
  Columns: {
    left: Slot
    right: Slot
    ratio: 'equal' | 'wide-left' | 'wide-right'
    gap: number
  }
  Spacer: { height: number }
  ColorSearch: FeatureSettings
  ColorList: FeatureSettings
  Quiz: FeatureSettings
  GalleryFeed: FeatureSettings
  PostFeed: FeatureSettings
}

export type VisualConfig = Config<VisualComponents, PageSettings>
export type VisualData = Data<VisualComponents, PageSettings>
