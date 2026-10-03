import { randomUUID } from 'node:crypto'
import type { Field, TextField } from 'payload'
export const hexValidator = (value: unknown) =>
  !value ||
  (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) ||
  '컬러 코드는 #RRGGBB 형식으로 입력하세요.'
export const urlValidator = (value: unknown) => {
  if (!value) return true
  try {
    const url = new URL(String(value))
    return (
      (['https:', 'http:'].includes(url.protocol) &&
        !url.username &&
        !url.password) ||
      'HTTP 또는 HTTPS 링크를 입력하세요.'
    )
  } catch {
    return '올바른 URL을 입력하세요.'
  }
}
export const slugField: TextField = {
  name: 'slug',
  type: 'text',
  label: 'URL 이름',
  required: true,
  unique: true,
  index: true,
  admin: {
    description:
      '영문 소문자·숫자·하이픈으로 입력합니다. 복제 시 새 URL이 자동 생성됩니다.',
  },
  validate: (value) =>
    Boolean(value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
    '영문 소문자·숫자·하이픈으로 입력하세요.',
  hooks: {
    beforeDuplicate: [
      ({ value }) => `${value}-copy-${randomUUID().slice(0, 8)}`,
    ],
  },
}
export const linksField: Field = {
  name: 'relatedLinks',
  type: 'array',
  label: '관련 자료',
  fields: [
    { name: 'title', type: 'text', required: true, label: '자료 제목' },
    {
      name: 'url',
      type: 'text',
      required: true,
      label: '외부 링크',
      validate: (value: string | null | undefined) =>
        value ? urlValidator(value) : '링크를 입력하세요.',
    },
    { name: 'sourceName', type: 'text', label: '출처' },
  ],
}
export const tagsField: Field = {
  name: 'tags',
  type: 'array',
  label: '태그',
  fields: [{ name: 'tag', type: 'text', required: true, label: '태그' }],
}
