import 'server-only'
import { cache } from 'react'
import { cms } from './content'
import {
  DEFAULT_NAVIGATION,
  resolveNavigationLink,
  type NavigationLink,
  type ResolvedLink,
} from './navigation-model'

export const getNavigation = cache(async () => {
  const payload = await cms()
  const doc = await payload.findGlobal({
    slug: 'navigation',
    depth: 1,
    draft: false,
    overrideAccess: true,
  })
  const navigation =
    doc._status === 'published'
      ? { items: doc.items || [], cta: doc.cta || {} }
      : DEFAULT_NAVIGATION
  const items = navigation.items
    .map((item: NavigationLink, index: number) =>
      resolveNavigationLink(item, index),
    )
    .filter((item): item is ResolvedLink => Boolean(item))
  return { items, cta: resolveNavigationLink(navigation.cta, -1) }
})
