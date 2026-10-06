import type { CollectionConfig } from 'payload'
import { contentAccess } from '../access/content'
import {
  revalidateContentAfterChange,
  revalidateContentAfterDelete,
} from '../hooks/revalidate-content'
import { hexValidator, linksField, slugField } from '../fields/shared'
import { colorRGB, searchText } from '../lib/color'
export const Dictionary: CollectionConfig = {
  slug: 'dictionary',
  labels: { singular: '사전 항목', plural: '컬러 사전' },
  admin: {
    useAsTitle: 'term',
    group: '컬러 사전',
    defaultColumns: ['term', 'slug', '_status'],
    components: {
      beforeListTable: [
        '/components/admin/PageManagementLinks#PageManagementLinks',
      ],
    },
  },
  access: contentAccess,
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const doc = {
          ...originalDoc,
          ...data,
          colorCode: { ...originalDoc?.colorCode, ...data.colorCode },
        }
        if (doc.colorCode?.hex && hexValidator(doc.colorCode.hex) === true) {
          data.colorCode = {
            ...originalDoc?.colorCode,
            ...data.colorCode,
            hex: doc.colorCode.hex.toUpperCase(),
            rgb: colorRGB(doc.colorCode.hex),
          }
        }
        data.searchText = searchText([
          doc.term || '',
          doc.colorCode?.hex || '',
          ...(doc.aliases || []).map((item: { alias: string }) => item.alias),
        ])
        return data
      },
    ],
  },
  fields: [
    {
      name: 'term',
      type: 'text',
      required: true,
      label: '단어명',
      index: true,
    },
    slugField,
    {
      name: 'aliases',
      type: 'array',
      label: '동의어·검색어',
      fields: [
        { name: 'alias', type: 'text', required: true, label: '검색어' },
      ],
    },
    {
      name: 'colorCode',
      type: 'group',
      label: '컬러 코드',
      fields: [
        {
          name: 'hex',
          type: 'text',
          required: true,
          label: 'HEX',
          validate: (value: string | null | undefined) =>
            value ? hexValidator(value) : 'HEX 코드를 입력하세요.',
        },
        {
          name: 'rgb',
          type: 'text',
          label: 'RGB (자동 계산)',
          admin: { readOnly: true },
        },
        {
          name: 'cmyk',
          type: 'text',
          label: 'CMYK',
          validate: (value: string | null | undefined) =>
            !value ||
            /^(?:100|[0-9]{1,2})\s*,\s*(?:100|[0-9]{1,2})\s*,\s*(?:100|[0-9]{1,2})\s*,\s*(?:100|[0-9]{1,2})$/.test(
              value,
            ) ||
            '0~100 사이의 네 값을 쉼표로 구분하세요.',
        },
      ],
    },
    { name: 'summary', type: 'textarea', required: true, label: '한 줄 소개' },
    { name: 'description', type: 'richText', label: '상세 설명' },
    linksField,
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: '대표 이미지',
    },
    {
      name: 'searchText',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
    },
  ],
}
