import type { CollectionConfig } from 'payload'
import { contentAccess } from '../access/content'
import { Hero, RichText, MediaBlock, Outlink } from '../blocks/content'
import { slugField, tagsField } from '../fields/shared'
import { lexicalText } from '../lib/text'
import { searchText } from '../lib/color'
import {
  normalizeVisualData,
  visualSearchText,
  validatePublishedContent,
} from '../lib/visual/validate'
import { saveVisualPage } from '../endpoints/save-visual-page'
import { restorePageVersion } from '../endpoints/restore-page-version'
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: '페이지', plural: '페이지' },
  admin: {
    useAsTitle: 'title',
    group: '콘텐츠',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    components: {
      views: {
        edit: {
          default: {
            Component: '/components/admin/PageEditorView#PageEditorView',
            tab: { label: '시각 편집' },
          },
          version: {
            Component: '/components/admin/PageVersionView#PageVersionView',
          },
          versions: {
            Component: '/components/admin/PageVersionsView#PageVersionsView',
          },
        },
      },
    },
  },
  endpoints: [saveVisualPage, restorePageVersion],
  access: contentAccess,
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const doc = { ...originalDoc, ...data }
        data.searchText = searchText([
          doc.title || '',
          doc.category || '',
          ...(doc.tags || []).map((item: { tag: string }) => item.tag),
          ...(doc.visualContent
            ? visualSearchText(doc.visualContent)
            : (doc.blocks || []).map(
                (block: {
                  headline?: string
                  subtitle?: string
                  title?: string
                  description?: string
                  content?: unknown
                }) =>
                  [
                    block.headline,
                    block.subtitle,
                    block.title,
                    block.description,
                    lexicalText(block.content),
                  ]
                    .filter(Boolean)
                    .join(' '),
              )),
        ])
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: '페이지 제목',
      hooks: { beforeDuplicate: [({ value }) => `${value} (복사본)`] },
    },
    slugField,
    {
      name: 'layoutType',
      type: 'select',
      required: true,
      defaultValue: 'layout-hero-grid',
      label: '디자인 템플릿',
      options: [
        { label: '헤드라인·그리드', value: 'layout-hero-grid' },
        { label: '아티클', value: 'layout-split-article' },
        { label: '비주얼 쇼케이스', value: 'layout-visual-showcase' },
        { label: '타임라인', value: 'layout-timeline' },
      ],
    },
    { name: 'category', type: 'text', label: '카테고리', index: true },
    tagsField,
    {
      name: 'visualContent',
      type: 'json',
      label: '시각 편집 콘텐츠',
      admin: { hidden: true },
      hooks: {
        beforeValidate: [
          async ({ value, req, siblingData }) => {
            if (!value) return value
            const normalized = await normalizeVisualData(value, req)
            if (siblingData._status === 'published')
              validatePublishedContent(normalized)
            return normalized
          },
        ],
      },
    },
    {
      name: 'blocks',
      type: 'blocks',
      label: '페이지 콘텐츠',
      blocks: [Hero, RichText, MediaBlock, Outlink],
    },
    {
      name: 'searchText',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
    },
    {
      name: 'seo',
      type: 'group',
      label: '검색·공유 설정',
      fields: [
        { name: 'metaTitle', type: 'text', label: '검색 제목' },
        { name: 'metaDescription', type: 'textarea', label: '검색 설명' },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          label: '공유 이미지',
        },
      ],
    },
  ],
}
