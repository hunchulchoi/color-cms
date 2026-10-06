import type { MetadataRoute } from 'next'
import { cms } from '@/lib/content'
import { pagePublicPath } from '@/lib/page-model'
export const revalidate = 3600
const base = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100').replace(
    /\/$/,
    '',
  )
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const root = base()
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/dictionary',
    '/my-color',
    '/gallery',
    '/stories',
  ].map((path) => ({ url: `${root}${path}` }))
  try {
    const payload = await cms()
    const [pages, colors] = await Promise.all([
      payload.find({
        collection: 'pages',
        overrideAccess: false,
        limit: 500,
        depth: 0,
      }),
      payload.find({
        collection: 'dictionary',
        overrideAccess: false,
        limit: 500,
        depth: 0,
      }),
    ])
    const entries = [
      ...staticRoutes,
      ...pages.docs.map((page) => ({
        url: `${root}${pagePublicPath(page)}`,
        lastModified: page.updatedAt,
      })),
      ...colors.docs.map((color) => ({
        url: `${root}/dictionary/${color.slug}`,
        lastModified: color.updatedAt,
      })),
    ]
    return [...new Map(entries.map((entry) => [entry.url, entry])).values()]
  } catch {
    return staticRoutes
  }
}
