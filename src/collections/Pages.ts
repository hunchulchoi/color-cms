import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { contentAccess } from '../access/content'
import {
  revalidateContentAfterChange,
  revalidateContentAfterDelete,
} from '../hooks/revalidate-content'
import { Hero, RichText, MediaBlock, Outlink } from '../blocks/content'
import { slugField, tagsField } from '../fields/shared'
import { lexicalText } from '../lib/text'
import { searchText } from '../lib/color'
import {
  normalizeVisualData,
  visualSearchText,
  validatePublishedContent,
} from '../lib/visual/validate'
import { validateHomeReferences } from '../lib/visual/validate-home'
import { saveVisualPage } from '../endpoints/save-visual-page'
import { restorePageVersion } from '../endpoints/restore-page-version'
import {
  PAGE_TYPE_OPTIONS,
  SYSTEM_PAGE_OPTIONS,
  validatePageIdentity,
} from '../lib/page-model'
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: '페이지', plural: '페이지' },
  admin: {
    useAsTitle: 'title',
    group: '콘텐츠',
    defaultColumns: ['title', 'pageType', 'slug', '_status', 'updatedAt'],
    components: {
      beforeListTable: [
        '/components/admin/PageManagementLinks#PageManagementLinks',
      ],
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
    beforeOperation: [
      async ({ args, operation, req }) => {
        if (operation !== 'create' || args.duplicateFromID == null) return
        const source = await req.payload.findByID({
          collection: 'pages',
          id: args.duplicateFromID,
          depth: 0,
          overrideAccess: false,
          req,
        })
        if (source.pageType === 'system')
          throw new APIError('기능 화면은 복제할 수 없습니다.', 400)
        args.draft = true
        args.data = { ...args.data, _status: 'draft' }
      },
    ],
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        const doc = { ...originalDoc, ...data }
        if (
          originalDoc?.pageType === 'system' &&
          (doc.pageType !== 'system' || doc.systemKey !== originalDoc.systemKey)
        )
          throw new APIError(
            '기능 화면의 종류와 연결 대상은 변경할 수 없습니다.',
            400,
          )
        const identity = validatePageIdentity(doc)
        if (identity !== true) throw new APIError(identity, 400)
        if (doc.pageType !== 'system') data.systemKey = null
        if (doc.pageType !== 'post') data.postCategory = null
        else if (doc.postCategory) {
          const category = await req.payload.findByID({
            collection: 'post-categories',
            id:
              typeof doc.postCategory === 'object'
                ? doc.postCategory.id
                : doc.postCategory,
            overrideAccess: false,
            req,
          })
          data.category = category.title
          doc.category = category.title
        }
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
      name: 'pageType',
      type: 'select',
      required: true,
      defaultValue: 'page',
      index: true,
      label: '페이지 종류',
      options: PAGE_TYPE_OPTIONS,
      hooks: {
        beforeDuplicate: [
          ({ value }) => {
            if (value === 'system')
              throw new APIError('기능 화면은 복제할 수 없습니다.', 400)
            return value
          },
        ],
      },
    },
    {
      name: 'systemKey',
      type: 'select',
      unique: true,
      index: true,
      label: '연결된 기능 화면',
      options: SYSTEM_PAGE_OPTIONS,
      admin: {
        readOnly: true,
        condition: (_, siblingData) => siblingData.pageType === 'system',
      },
    },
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
    {
      name: 'postCategory',
      type: 'relationship',
      relationTo: 'post-categories',
      label: '포스트 카테고리',
      admin: { condition: (_, siblingData) => siblingData.pageType === 'post' },
    },
    tagsField,
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: '대표 이미지',
      filterOptions: { mimeType: { contains: 'image/' } },
      validate: async (value: unknown, { req }: { req: PayloadRequest }) => {
        if (!value) return true
        const id = typeof value === 'object' && 'id' in value ? value.id : value
        if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1)
          return '대표 이미지를 선택하세요.'
        const media = await req.payload.findByID({
          collection: 'media',
          id,
          depth: 0,
          overrideAccess: false,
          req,
        })
        return (
          media.mimeType?.startsWith('image/') ||
          '대표 이미지에는 이미지 파일을 선택하세요.'
        )
      },
    },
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
            await validateHomeReferences(
              normalized,
              req,
              siblingData._status === 'published',
            )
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
