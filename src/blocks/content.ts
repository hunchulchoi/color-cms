import type { Block } from 'payload'
import { hexValidator, urlValidator } from '../fields/shared'
export const Hero: Block = {
  slug: 'hero',
  labels: { singular: '헤드라인', plural: '헤드라인' },
  fields: [
    { name: 'headline', type: 'text', required: true, label: '헤드라인' },
    { name: 'subtitle', type: 'textarea', label: '소개 문구' },
    {
      name: 'backgroundColor',
      type: 'text',
      label: '배경 컬러',
      defaultValue: '#F7F5F0',
      validate: hexValidator,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: '대표 이미지',
    },
  ],
}
export const RichText: Block = {
  slug: 'richText',
  labels: { singular: '본문', plural: '본문' },
  fields: [
    { name: 'content', type: 'richText', required: true, label: '본문' },
  ],
}
export const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: '이미지·영상', plural: '이미지·영상' },
  fields: [
    {
      name: 'images',
      type: 'array',
      label: '이미지·영상 파일',
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: '파일',
        },
      ],
    },
    {
      name: 'videoURL',
      type: 'text',
      label: 'YouTube·Vimeo 링크',
      validate: (value: string | null | undefined) => {
        if (!value) return true
        if (urlValidator(value) !== true) return '올바른 영상 URL을 입력하세요.'
        const url = new URL(value)
        return (
          [
            'youtube.com',
            'www.youtube.com',
            'youtu.be',
            'vimeo.com',
            'www.vimeo.com',
          ].includes(url.hostname) || 'YouTube 또는 Vimeo 링크를 입력하세요.'
        )
      },
    },
    { name: 'caption', type: 'textarea', label: '캡션' },
  ],
}
export const Outlink: Block = {
  slug: 'outlink',
  labels: { singular: '외부 링크', plural: '외부 링크' },
  fields: [
    { name: 'title', type: 'text', required: true, label: '제목' },
    {
      name: 'url',
      type: 'text',
      required: true,
      label: '링크',
      validate: (value: string | null | undefined) =>
        value ? urlValidator(value) : '링크를 입력하세요.',
    },
    { name: 'description', type: 'textarea', label: '설명' },
  ],
}
