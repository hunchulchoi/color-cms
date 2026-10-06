import type { GlobalConfig } from 'payload'
import { authenticated } from '../access/content'
import {
  navigationLinkFields,
  validateNavigationLinks,
} from '../fields/navigation-link'
import { revalidateGlobalAfterChange } from '../hooks/revalidate-content'
import type { NavigationLink } from '../lib/navigation-model'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: '상단 메뉴',
  admin: {
    group: '사이트 운영',
    description:
      'PC와 모바일에서 같은 메뉴를 사용합니다. 배열을 끌어 순서를 바꾸고, 수정 후 발행하세요.',
  },
  access: {
    read: authenticated,
    readVersions: authenticated,
    update: authenticated,
  },
  versions: { drafts: true, max: 20 },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        const doc = {
          ...originalDoc,
          ...data,
          cta: { ...originalDoc?.cta, ...data.cta },
        }
        await validateNavigationLinks(
          [
            ...(doc.items || []).map((item: NavigationLink, index: number) => ({
              item,
              path: `items.${index}`,
            })),
            { item: doc.cta || {}, path: 'cta' },
          ],
          req,
          doc._status === 'published',
        )
        return data
      },
    ],
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: '메뉴 항목 (위에서 아래 순서)',
      fields: navigationLinkFields(),
    },
    {
      name: 'cta',
      type: 'group',
      label: '상단 주요 버튼',
      fields: navigationLinkFields(),
    },
  ],
}
