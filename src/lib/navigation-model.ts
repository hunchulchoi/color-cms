import type { Page } from '@/payload-types'
import {
  isSystemPageKey,
  pagePublicPath,
  systemPagePath,
  type SystemPageKey,
} from './page-model'
import { urlValidator } from './url'

export type NavigationLink = {
  id?: string | null
  label?: string | null
  visible?: boolean | null
  targetType?: 'system' | 'page' | 'external' | null
  systemKey?: SystemPageKey | null
  page?: number | Page | null
  url?: string | null
  newTab?: boolean | null
}
export type ResolvedLink = {
  id: string
  label: string
  href: string
  newTab: boolean
}
export const DEFAULT_NAVIGATION = {
  items: [
    {
      label: '컬러 사전',
      targetType: 'system',
      systemKey: 'dictionary',
      visible: true,
    },
    {
      label: '나의 컬러 찾기',
      targetType: 'system',
      systemKey: 'my-color',
      visible: true,
    },
    {
      label: '컬러 갤러리',
      targetType: 'system',
      systemKey: 'gallery',
      visible: true,
    },
    {
      label: '색의 이야기',
      targetType: 'system',
      systemKey: 'stories',
      visible: true,
    },
  ],
  cta: {
    label: '나의 색 만나기',
    targetType: 'system',
    systemKey: 'my-color',
    visible: true,
  },
} satisfies { items: NavigationLink[]; cta: NavigationLink }
export function resolveNavigationLink(
  item: NavigationLink,
  index: number,
): ResolvedLink | null {
  if (item.visible === false || !item.label?.trim()) return null
  let href: string | undefined
  if (item.targetType === 'system' && isSystemPageKey(item.systemKey))
    href = systemPagePath(item.systemKey)
  if (
    item.targetType === 'page' &&
    typeof item.page === 'object' &&
    item.page?._status === 'published'
  )
    href = pagePublicPath(item.page)
  if (
    item.targetType === 'external' &&
    item.url &&
    urlValidator(item.url) === true
  )
    href = item.url
  return href
    ? {
        id: item.id || `${index}-${item.targetType}`,
        label: item.label.trim(),
        href,
        newTab: Boolean(item.newTab),
      }
    : null
}
