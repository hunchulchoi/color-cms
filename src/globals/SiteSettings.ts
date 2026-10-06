import { ValidationError, type GlobalConfig } from 'payload'
import { authenticated } from '../access/content'
import { imageUpload } from '../fields/image-upload'
import { hexValidator } from '../fields/shared'
import { DEFAULT_SITE_SETTINGS as defaults } from '../lib/site-settings'
import { revalidateGlobalAfterChange } from '../hooks/revalidate-content'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: '사이트 공통 설정',
  admin: {
    group: '사이트 운영',
    description:
      '사이트명·브랜드·로고·기본 검색 정보를 편집합니다. 초안 저장 후 발행해야 공개 화면에 반영됩니다.',
  },
  // Public rendering reads the published record through the server helper.
  access: {
    read: authenticated,
    readVersions: authenticated,
    update: authenticated,
  },
  versions: { drafts: true, max: 20 },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        for (const name of [
          'siteName',
          'subName',
          'description',
          'tagline',
          'logoAlt',
        ])
          if (typeof data[name] === 'string') data[name] = data[name].trim()
        if (
          (data.logo === undefined ? originalDoc?.logo : data.logo) &&
          !(
            data.logoAlt === undefined ? originalDoc?.logoAlt : data.logoAlt
          )?.trim()
        )
          throw new ValidationError({
            errors: [
              {
                path: 'logoAlt',
                message: '로고를 설명하는 대체 텍스트를 입력하세요.',
              },
            ],
          })
        return data
      },
    ],
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      label: '사이트명',
      required: true,
      maxLength: 80,
      defaultValue: defaults.siteName,
      validate: (value: unknown) =>
        (typeof value === 'string' &&
          Boolean(value.trim()) &&
          value.length <= 80) ||
        '사이트명을 1~80자로 입력하세요.',
    },
    {
      name: 'subName',
      type: 'text',
      label: '보조 이름',
      maxLength: 100,
      defaultValue: defaults.subName,
    },
    imageUpload('logo', '공통 로고'),
    {
      name: 'logoAlt',
      type: 'text',
      label: '로고 대체 텍스트',
      maxLength: 160,
      defaultValue: defaults.logoAlt,
    },
    {
      name: 'description',
      type: 'textarea',
      label: '사이트 소개',
      maxLength: 500,
      defaultValue: defaults.description,
    },
    {
      name: 'tagline',
      type: 'textarea',
      label: '브랜드 문구',
      maxLength: 300,
      defaultValue: defaults.tagline,
    },
    {
      name: 'seo',
      type: 'group',
      label: '기본 검색·공유 정보',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
          label: '기본 검색 제목',
          maxLength: 160,
          defaultValue: defaults.seo.metaTitle,
          admin: {
            description:
              '비워 두면 사이트명·보조 이름을 사용합니다. 페이지 개별 검색 제목이 우선합니다.',
          },
        },
        {
          name: 'metaDescription',
          type: 'textarea',
          label: '기본 검색 설명',
          maxLength: 320,
          defaultValue: defaults.seo.metaDescription,
          admin: {
            description:
              '비워 두면 사이트 소개를 사용합니다. 페이지 개별 설명이 우선합니다.',
          },
        },
        imageUpload('ogImage', '기본 공유 이미지'),
      ],
    },
    {
      name: 'theme',
      type: 'group',
      label: '공통 디자인 색상',
      admin: {
        description:
          '배경·본문·버튼과 강조색만 바꿀 수 있습니다. 개별 콘텐츠 요소에 지정한 색은 해당 요소 설정을 따릅니다.',
      },
      fields: [
        {
          type: 'row',
          fields: (
            [
              ['backgroundColor', '배경색'],
              ['textColor', '본문색'],
              ['accentColor', '강조색'],
            ] as const
          ).map(([name, label]) => ({
            name,
            label,
            type: 'text' as const,
            required: true,
            defaultValue: defaults.theme[name],
            admin: {
              width: '33.333%',
              components: { Field: '/components/admin/ColorField#ColorField' },
            },
            validate: (value: unknown) =>
              value ? hexValidator(value) : '#RRGGBB 색상을 입력하세요.',
          })),
        },
      ],
    },
  ],
}
