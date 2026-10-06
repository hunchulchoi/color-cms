import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
const { QuizOptionPicker } = await loadTS(
  'src/components/admin/QuizFirstOptionField.tsx',
  {
    '@payloadcms/ui': stub(
      'export const useField=()=>({});export const useFormFields=()=>null;export const useDocumentInfo=()=>({})',
    ),
  },
)
test('first-option picker renders names and prevents another rule using an occupied branch', () => {
  const html = renderToStaticMarkup(
    React.createElement(QuizOptionPicker, {
      value: 'morning',
      onChange() {},
      options: [
        { optionKey: 'morning', label: '아침 빛' },
        { optionKey: 'evening', label: '저녁 풍경' },
      ],
      occupied: ['evening'],
      loading: false,
    }),
  )
  assert(html.includes('아침 빛'))
  assert(html.includes('저녁 풍경'))
  assert(/<option value="evening" disabled="">/.test(html))
  assert(!html.includes('첫 번째 선택지 ID'))
})
