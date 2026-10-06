import { ValidationError, type Field, type PayloadRequest } from 'payload'
import {
  SYSTEM_PAGE_OPTIONS,
  isSystemPageKey,
  validatePageIdentity,
} from '../lib/page-model'
import type { NavigationLink } from '../lib/navigation-model'
import { urlValidator } from './shared'

export function navigationLinkFields(): Field[] {
  return [
    {
      name: 'label',
      type: 'text',
      label: '표시 이름',
      maxLength: 120,
      required: true,
    },
    {
      name: 'visible',
      type: 'checkbox',
      label: '공개 메뉴에 표시',
      defaultValue: true,
      admin: {
        description:
          '이 항목만 숨깁니다. 연결된 페이지의 공개 상태는 바뀌지 않습니다.',
      },
    },
    {
      name: 'targetType',
      type: 'select',
      label: '연결 유형',
      required: true,
      defaultValue: 'system',
      options: [
        { label: '기능 화면', value: 'system' },
        { label: '일반 페이지·포스트', value: 'page' },
        { label: '외부 링크', value: 'external' },
      ],
    },
    {
      name: 'systemKey',
      type: 'select',
      label: '기능 화면',
      options: SYSTEM_PAGE_OPTIONS,
      admin: { condition: (_, sibling) => sibling.targetType === 'system' },
    },
    {
      name: 'page',
      type: 'relationship',
      label: '연결할 페이지',
      relationTo: 'pages',
      filterOptions: {
        and: [
          { pageType: { not_equals: 'system' } },
          { _status: { equals: 'published' } },
        ],
      },
      admin: { condition: (_, sibling) => sibling.targetType === 'page' },
    },
    {
      name: 'url',
      type: 'text',
      label: '외부 URL',
      maxLength: 2048,
      validate: urlValidator,
      admin: {
        condition: (_, sibling) => sibling.targetType === 'external',
        description:
          'HTTP/HTTPS 주소를 입력하세요. 내부 화면은 기능 화면 또는 페이지 선택으로 연결합니다.',
      },
    },
    {
      name: 'newTab',
      type: 'checkbox',
      label: '새 창에서 열기',
      defaultValue: false,
    },
  ]
}

export async function validateNavigationLinks(
  rows: { item: NavigationLink; path: string }[],
  req: PayloadRequest,
  publishing: boolean,
) {
  const errors: { path: string; message: string }[] = []
  for (const { item, path } of rows) {
    const label = item.label?.trim() || '이름 없는 항목'
    if (!publishing || item.visible === false) continue
    if (!item.label?.trim())
      errors.push({ path: `${path}.label`, message: '표시 이름을 입력하세요.' })
    if (item.targetType === 'system' && !isSystemPageKey(item.systemKey))
      errors.push({
        path: `${path}.systemKey`,
        message: `${label}: 기능 화면을 선택하세요.`,
      })
    else if (item.targetType === 'page') {
      const input = typeof item.page === 'object' ? item.page?.id : item.page
      const id =
        typeof input === 'string' && /^[1-9]\d*$/.test(input)
          ? Number(input)
          : input
      if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1)
        errors.push({
          path: `${path}.page`,
          message: `${label}: 연결할 공개 페이지를 선택하세요.`,
        })
      else {
        const result = await req.payload.find({
          collection: 'pages',
          req,
          overrideAccess: false,
          depth: 0,
          limit: 1,
          where: {
            and: [
              { id: { equals: id } },
              { _status: { equals: 'published' } },
              { pageType: { not_equals: 'system' } },
            ],
          },
        })
        if (!result.docs.length)
          errors.push({
            path: `${path}.page`,
            message: `${label}: 연결된 페이지가 삭제되었거나 미발행입니다. 먼저 페이지를 발행하거나 메뉴를 숨기세요.`,
          })
        else if (validatePageIdentity(result.docs[0]) !== true)
          errors.push({
            path: `${path}.page`,
            message: `${label}: 연결된 페이지의 공개 주소를 먼저 수정하세요.`,
          })
      }
    } else if (item.targetType === 'external') {
      if (!item.url || urlValidator(item.url) !== true)
        errors.push({
          path: `${path}.url`,
          message: `${label}: 올바른 HTTP/HTTPS URL을 입력하세요.`,
        })
      else {
        const normalizeHost = (host: string) =>
          ['localhost', '127.0.0.1', '[::1]', '::1'].includes(host)
            ? 'loopback'
            : host
        const hosts = [
          new URL(req.payload.config.serverURL || 'http://127.0.0.1:3100')
            .hostname,
        ]
        if (req.url) hosts.push(new URL(req.url).hostname)
        const requestHost = req.headers.get('host')
        if (requestHost) {
          try {
            hosts.push(new URL(`http://${requestHost}`).hostname)
          } catch {
            /* Ignore malformed request hosts. */
          }
        }
        if (
          hosts.some(
            (host) =>
              normalizeHost(host) ===
              normalizeHost(new URL(item.url!).hostname),
          )
        )
          errors.push({
            path: `${path}.url`,
            message: `${label}: 내부 주소는 기능 화면 또는 페이지 선택으로 연결하세요.`,
          })
      }
    } else if (!['system', 'page', 'external'].includes(item.targetType || ''))
      errors.push({
        path: `${path}.targetType`,
        message: `${label}: 연결 유형을 선택하세요.`,
      })
  }
  if (errors.length) throw new ValidationError({ errors })
}
