import { randomUUID } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { authenticated } from '../access/content'
import { slugField } from '../fields/shared'
import {
  revalidateContentAfterChange,
  revalidateContentAfterDelete,
} from '../hooks/revalidate-content'

export const PostCategories: CollectionConfig = {
  slug: 'post-categories',
  labels: { singular: '포스트 카테고리', plural: '포스트 카테고리' },
  admin: { useAsTitle: 'title', group: '콘텐츠' },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        if (typeof data.title === 'string') data.title = data.title.trim()
        if (!data.slug && !originalDoc?.slug)
          data.slug = `category-${randomUUID().slice(0, 8)}`
        return data
      },
    ],
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      unique: true,
      label: '카테고리 이름',
    },
    { ...slugField, admin: { hidden: true } },
  ],
}
