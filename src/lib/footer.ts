import 'server-only'
import { cache } from 'react'
import { cms } from './content'
import {
  DEFAULT_FOOTER,
  FOOTER_PAGE_LINKS,
  FOOTER_BOTTOM_LINKS,
  demoLoginEnabled,
} from './footer-model'
import {
  resolveNavigationLink,
  type NavigationLink,
  type ResolvedLink,
} from './navigation-model'

export const getFooterSettings = cache(async () => {
  const payload = await cms()
  const doc = await payload.findGlobal({
    slug: 'footer-settings',
    depth: 1,
    draft: false,
    overrideAccess: true,
  })
  if (doc._status === 'published') {
    const links = (items: NavigationLink[]) =>
      items
        .map(resolveNavigationLink)
        .filter((item): item is ResolvedLink => Boolean(item))
    return {
      ...doc,
      links: links(doc.links || []),
      extraLinks: links(doc.extraLinks || []),
      bottomLinks: links(doc.bottomLinks || []),
      showDemoLogin: Boolean(doc.showDemoLogin && demoLoginEnabled()),
    }
  }
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    depth: 0,
    limit: 5,
    where: {
      and: [
        {
          slug: {
            in: [...FOOTER_PAGE_LINKS, ...FOOTER_BOTTOM_LINKS].map(
              (item) => item.slug,
            ),
          },
        },
        { _status: { equals: 'published' } },
      ],
    },
  })
  const defaults = (items: readonly { slug: string; label: string }[]) =>
    items.flatMap((item, index) => {
      const page = result.docs.find((page) => page.slug === item.slug)
      const link = page
        ? resolveNavigationLink(
            { label: item.label, targetType: 'page', page, visible: true },
            index,
          )
        : null
      return link ? [link] : []
    })
  return {
    ...DEFAULT_FOOTER,
    links: defaults(FOOTER_PAGE_LINKS),
    extraLinks: [],
    bottomLinks: defaults(FOOTER_BOTTOM_LINKS),
    showDemoLogin: false,
  }
})
export type PublicFooter = Awaited<ReturnType<typeof getFooterSettings>>
