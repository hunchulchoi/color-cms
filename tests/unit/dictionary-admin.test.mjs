import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
test('page manager exposes dictionary screen editing and dictionary entry management', async () => {
  const { PageManagementLinks } = await loadTS(
    'src/components/admin/PageManagementLinks.tsx',
  )
  const html = renderToStaticMarkup(React.createElement(PageManagementLinks))
  assert(html.includes('사전 화면 편집'))
  assert(html.includes('where[systemKey][equals]=dictionary'))
  assert(html.includes('사전 항목 관리'))
  assert(html.includes('href="/admin/collections/dictionary"'))
})
