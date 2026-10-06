import 'server-only'
import { cache } from 'react'
import type { Metadata } from 'next'
import type { Media } from '@/payload-types'
import { cms, findSystemPage } from './content'
import { mediaObject } from './media'
import { DEFAULT_SITE_SETTINGS } from './site-settings'
import { systemPagePath, type SystemPageKey } from './page-model'

export const getSiteSettings = cache(async () => {
  const payload = await cms()
  const doc = await payload.findGlobal({
    slug: 'site-settings',
    depth: 1,
    draft: false,
    overrideAccess: true,
  })
  const published = doc._status === 'published' ? doc : null
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...published,
    siteName: published?.siteName?.trim() || DEFAULT_SITE_SETTINGS.siteName,
    logo: mediaObject(published?.logo),
    seo: { ...DEFAULT_SITE_SETTINGS.seo, ...published?.seo },
    theme: {
      backgroundColor:
        published?.theme?.backgroundColor ||
        DEFAULT_SITE_SETTINGS.theme.backgroundColor,
      textColor:
        published?.theme?.textColor || DEFAULT_SITE_SETTINGS.theme.textColor,
      accentColor:
        published?.theme?.accentColor ||
        DEFAULT_SITE_SETTINGS.theme.accentColor,
    },
  }
})
export type SiteBrand = Awaited<ReturnType<typeof getSiteSettings>>

export async function contentMetadata({
  title,
  description,
  image,
  path,
}: {
  title?: string | null
  description?: string | null
  image?: Media | number | null
  path?: string
} = {}): Promise<Metadata> {
  const site = await getSiteSettings()
  const label = title?.trim()
    ? `${title.trim()} | ${site.siteName}`
    : site.seo.metaTitle?.trim() ||
      `${site.siteName}${site.subName ? ` | ${site.subName}` : ''}`
  const summary =
    description?.trim() ||
    site.seo.metaDescription?.trim() ||
    site.description ||
    undefined
  const shared = mediaObject(image) || mediaObject(site.seo.ogImage)
  const images = shared?.url
    ? [{ url: shared.url, alt: shared.alt }]
    : [
        {
          url: '/opengraph-image',
          alt: `${site.siteName} — ${site.description || ''}`,
        },
      ]
  return {
    title: label,
    description: summary,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: label,
      description: summary,
      siteName: site.siteName,
      locale: 'ko_KR',
      type: 'website',
      ...(path ? { url: path } : {}),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: label,
      description: summary,
      images: images.map((image) => image.url),
    },
  }
}

export async function systemMetadata(
  key: SystemPageKey,
  title: string,
  description: string,
): Promise<Metadata> {
  const screen = await findSystemPage(key)
  return contentMetadata({
    title: screen?.seo?.metaTitle || screen?.title || title,
    description: screen?.seo?.metaDescription || description,
    image: screen?.seo?.ogImage || screen?.featuredImage,
    path: systemPagePath(key),
  })
}
