import type { CollectionConfig } from 'payload'
import { contentAccess, authenticated } from '../access/content'
import { slugField, tagsField } from '../fields/shared'
import {
  revalidateContentAfterChange,
  revalidateContentAfterDelete,
} from '../hooks/revalidate-content'
export const GalleryCategories: CollectionConfig = {
  slug: 'gallery-categories',
  labels: { singular: '갤러리 카테고리', plural: '갤러리 카테고리' },
  admin: { useAsTitle: 'title', group: '갤러리' },
  hooks: {
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
  },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: '카테고리명' },
    slugField,
  ],
}
export const Galleries: CollectionConfig = {
  slug: 'galleries',
  labels: { singular: '갤러리', plural: '갤러리' },
  admin: {
    useAsTitle: 'title',
    group: '갤러리',
    defaultColumns: ['title', 'category', '_status'],
  },
  access: contentAccess,
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: '제목' },
    slugField,
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'gallery-categories',
      required: true,
      label: '카테고리',
    },
    {
      name: 'images',
      type: 'array',
      required: true,
      minRows: 1,
      label: '이미지',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: '이미지',
          filterOptions: { mimeType: { contains: 'image/' } },
        },
        { name: 'caption', type: 'text', label: '이미지 설명' },
      ],
    },
    { name: 'caption', type: 'textarea', label: '갤러리 소개' },
    tagsField,
  ],
}
