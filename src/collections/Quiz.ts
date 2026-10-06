import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { readyQuizzes } from '../endpoints/ready-quizzes'
import { cloneQuiz } from '../endpoints/clone-quiz'
import { contentAccess } from '../access/content'
import { slugField } from '../fields/shared'
import {
  revalidateContentAfterChange,
  revalidateContentAfterDelete,
} from '../hooks/revalidate-content'
import { ensureOptionKeys, validateQuizOptions } from '../lib/quiz-authoring'
const optionValidator =
  (min: number, max = Infinity) =>
  (value: unknown) =>
    validateQuizOptions(value, min, max)
const optionKey = {
  name: 'optionKey',
  type: 'text' as const,
  required: true,
  label: '선택지 ID',
  defaultValue: () => `choice-${crypto.randomUUID()}`,
  admin: {
    hidden: true,
    description: '연결 키는 저장 시 자동 생성되고 기존 선택지는 유지합니다.',
  },
  validate: (value: string | null | undefined) =>
    Boolean(value && /^[a-zA-Z0-9_-]+$/.test(value)) ||
    '영문·숫자·하이픈·밑줄만 사용할 수 있습니다.',
}
export const QuizQuestions: CollectionConfig = {
  slug: 'quiz-questions',
  endpoints: [readyQuizzes, cloneQuiz],
  disableDuplicate: true,
  labels: { singular: '첫 번째 질문', plural: '첫 번째 질문' },
  admin: { useAsTitle: 'title', group: '나의 컬러 찾기' },
  access: contentAccess,
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data?.options) return data
        try {
          data.options = ensureOptionKeys(
            data.options,
            originalDoc?.options || [],
          )
        } catch (cause) {
          throw new APIError(
            cause instanceof Error ? cause.message : '선택지를 확인하세요.',
            400,
          )
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        if (!originalDoc?.id || !data.options || data._status === 'draft')
          return data
        const keys = data.options.map(
          (item: { optionKey: string }) => item.optionKey,
        )
        const rules = await req.payload.find({
          collection: 'quiz-rules',
          req,
          limit: 1,
          where: {
            and: [
              { question: { equals: originalDoc.id } },
              { _status: { equals: 'published' } },
              { q1OptionKey: { not_in: keys } },
            ],
          },
        })
        if (rules.docs.length)
          throw new APIError(
            '사용 중인 선택지를 삭제하려면 연결된 두 번째 질문을 먼저 비공개로 전환하세요.',
            400,
          )
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: '퀴즈 이름' },
    slugField,
    { name: 'prompt', type: 'text', required: true, label: '첫 번째 질문' },
    {
      name: 'connections',
      type: 'ui',
      admin: {
        components: {
          Field:
            '/components/admin/QuizConnectionSummary#QuizConnectionSummary',
        },
      },
    },
    {
      name: 'options',
      type: 'array',
      required: true,
      minRows: 4,
      maxRows: 7,
      label: '첫 번째 선택지',
      validate: optionValidator(4, 7),
      fields: [
        optionKey,
        { name: 'label', type: 'text', required: true, label: '선택지 문구' },
        { name: 'image', type: 'upload', relationTo: 'media', label: '이미지' },
      ],
    },
  ],
}
export const QuizRules: CollectionConfig = {
  slug: 'quiz-rules',
  labels: { singular: '두 번째 질문·결과', plural: '두 번째 질문·결과' },
  admin: { useAsTitle: 'q2Prompt', group: '나의 컬러 찾기' },
  disableDuplicate: true,
  access: contentAccess,
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateContentAfterChange],
    afterDelete: [revalidateContentAfterDelete],
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        if (data.q2Options) {
          try {
            data.q2Options = ensureOptionKeys(
              data.q2Options,
              originalDoc?.q2Options || [],
            )
          } catch (cause) {
            throw new APIError(
              cause instanceof Error ? cause.message : '선택지를 확인하세요.',
              400,
            )
          }
        }
        const doc = { ...originalDoc, ...data }
        const question =
          typeof doc.question === 'object' ? doc.question?.id : doc.question
        if (question && doc.q1OptionKey)
          data.branchKey = `${question}:${doc.q1OptionKey}`
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const doc = { ...originalDoc, ...data }
        if (doc._status !== 'published') return data
        const id =
          typeof doc.question === 'object' ? doc.question.id : doc.question
        const question = await req.payload.findByID({
          collection: 'quiz-questions',
          id,
          req,
          draft: false,
          overrideAccess: false,
          depth: 0,
        })
        if (
          question._status !== 'published' ||
          !question.options.some(
            (option) => option.optionKey === doc.q1OptionKey,
          )
        )
          throw new APIError(
            '발행된 첫 번째 질문에 속한 선택지를 선택하세요.',
            400,
          )
        for (const option of doc.q2Options || []) {
          const colorID =
            typeof option.resultColor === 'object'
              ? option.resultColor.id
              : option.resultColor
          const color = await req.payload.findByID({
            collection: 'dictionary',
            id: colorID,
            req,
            draft: false,
            overrideAccess: false,
            depth: 0,
          })
          if (color._status !== 'published')
            throw new APIError(
              '결과 컬러는 공개된 사전 항목을 선택하세요.',
              400,
            )
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'question',
      type: 'relationship',
      relationTo: 'quiz-questions',
      required: true,
      label: '첫 번째 질문',
    },
    {
      name: 'q1OptionKey',
      type: 'text',
      required: true,
      label: '첫 번째 선택지',
      admin: {
        components: {
          Field: '/components/admin/QuizFirstOptionField#QuizFirstOptionField',
        },
        description: '첫 번째 질문을 선택한 뒤 선택지 이름으로 연결하세요.',
      },
    },
    { name: 'q2Prompt', type: 'text', required: true, label: '두 번째 질문' },
    {
      name: 'q2Options',
      type: 'array',
      required: true,
      minRows: 2,
      label: '두 번째 선택지와 결과',
      validate: optionValidator(2),
      fields: [
        optionKey,
        { name: 'label', type: 'text', required: true, label: '선택지 문구' },
        {
          name: 'resultColor',
          type: 'relationship',
          relationTo: 'dictionary',
          required: true,
          label: '결과 컬러',
        },
        {
          name: 'resultMessage',
          type: 'textarea',
          required: true,
          label: '맞춤형 결과 메시지',
        },
      ],
    },
    {
      name: 'branchKey',
      type: 'text',
      unique: true,
      index: true,
      admin: { hidden: true },
    },
  ],
}
