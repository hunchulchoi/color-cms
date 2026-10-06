import type { GlobalConfig } from 'payload'
import { authenticated } from '../access/content'
import {
  navigationLinkFields,
  validateNavigationLinks,
} from '../fields/navigation-link'
import { revalidateGlobalAfterChange } from '../hooks/revalidate-content'
import { DEFAULT_FOOTER } from '../lib/footer-model'
import type { NavigationLink } from '../lib/navigation-model'

export const FooterSettings: GlobalConfig = {
  slug: 'footer-settings',
  label: '푸터',
  admin: {
    group: '사이트 운영',
    description: '푸터 문구와 안내·외부 링크를 편집합니다. 변경 후 발행하세요.',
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
        const doc = { ...originalDoc, ...data }
        const rows = ['links', 'extraLinks', 'bottomLinks'].flatMap((name) =>
          (doc[name] || []).map((item: NavigationLink, index: number) => ({
            item,
            path: `${name}.${index}`,
          })),
        )
        await validateNavigationLinks(rows, req, doc._status === 'published')
        return data
      },
    ],
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      name: 'description',
      type: 'textarea',
      label: '푸터 소개',
      maxLength: 500,
      defaultValue: DEFAULT_FOOTER.description,
      admin: {
        description: '비워 두면 사이트 공통 설정의 브랜드 문구를 사용합니다.',
      },
    },
    {
      name: 'copyrightText',
      type: 'text',
      label: '저작권 문구',
      maxLength: 300,
      defaultValue: DEFAULT_FOOTER.copyrightText,
      admin: {
        description:
          '{year}는 현재 연도, {siteName}은 사이트명, {subName}은 보조 이름으로 바뀝니다.',
      },
    },
    {
      name: 'bottomText',
      type: 'text',
      label: '하단 문구',
      maxLength: 300,
      defaultValue: DEFAULT_FOOTER.bottomText,
    },
    {
      name: 'links',
      type: 'array',
      label: '안내 링크',
      fields: navigationLinkFields(),
    },
    {
      name: 'extraLinks',
      type: 'array',
      label: '외부·SNS 및 추가 링크',
      fields: navigationLinkFields(),
    },
    {
      name: 'bottomLinks',
      type: 'array',
      label: '하단 링크',
      fields: navigationLinkFields(),
    },
    {
      name: 'showAdminLink',
      type: 'checkbox',
      label: '콘텐츠 관리 링크 표시',
      defaultValue: DEFAULT_FOOTER.showAdminLink,
    },
    {
      name: 'showDemoLogin',
      type: 'checkbox',
      label: '개발용 데모 로그인 링크 표시',
      defaultValue: DEFAULT_FOOTER.showDemoLogin,
      admin: {
        description:
          '개발 환경에서 ENABLE_DEMO_LOGIN=true와 데모 계정 환경변수가 설정된 경우에만 표시합니다. 운영 환경에서는 항상 비활성화됩니다.',
      },
    },
  ],
}
