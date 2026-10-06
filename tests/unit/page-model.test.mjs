import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import ts from 'typescript'

const source = await readFile(
  new URL('../../src/lib/page-model.ts', import.meta.url),
  'utf8',
)
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
})
const {
  SYSTEM_PAGES,
  isSystemPageKey,
  systemPagePath,
  validatePageIdentity,
  pagePublicPath,
  isReservedPublicPath,
} = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
)

test('all five functional screens have unique, stable routes', () => {
  assert.deepEqual(Object.keys(SYSTEM_PAGES), [
    'home',
    'dictionary',
    'my-color',
    'gallery',
    'stories',
  ])
  assert.deepEqual(
    Object.values(SYSTEM_PAGES).map((p) => p.path),
    ['/', '/dictionary', '/my-color', '/gallery', '/stories'],
  )
  for (const key of Object.keys(SYSTEM_PAGES)) {
    const page = {
      pageType: 'system',
      systemKey: key,
      slug: key,
      title: '변경한 메뉴 이름',
    }
    assert.equal(pagePublicPath(page), systemPagePath(key))
  }
})

test('existing pages and new pages/posts retain the /pages namespace', () => {
  for (const page of [
    { slug: 'about' },
    { pageType: 'page', slug: 'about' },
    { pageType: 'post', slug: 'about' },
  ])
    assert.equal(pagePublicPath(page), '/pages/about')
  assert.equal(
    pagePublicPath({ pageType: 'page', slug: 'dictionary' }),
    '/pages/dictionary',
  )
})

test('system identifiers cannot be omitted, forged or inherited', () => {
  for (const key of [
    undefined,
    '',
    'unknown',
    '__proto__',
    'constructor',
    'toString',
  ]) {
    assert.equal(isSystemPageKey(key), false)
    assert.notEqual(
      validatePageIdentity({
        pageType: 'system',
        systemKey: key,
        slug: 'home',
      }),
      true,
    )
  }
  assert.throws(() => systemPagePath('__proto__'))
  assert.throws(() =>
    pagePublicPath({ pageType: 'system', systemKey: 'unknown', slug: 'home' }),
  )
})

test('system identity remains fixed and cannot be attached to ordinary content', () => {
  assert.notEqual(
    validatePageIdentity({
      pageType: 'system',
      systemKey: 'home',
      slug: 'new-home',
    }),
    true,
  )
  for (const pageType of ['page', 'post', undefined])
    assert.notEqual(
      validatePageIdentity({ pageType, systemKey: 'home', slug: 'home' }),
      true,
    )
  assert.notEqual(
    validatePageIdentity({ pageType: 'invalid', slug: 'about' }),
    true,
  )
})

test('invalid slugs cannot produce public page URLs', () => {
  for (const slug of [
    '',
    '/admin',
    '../api',
    'UPPER',
    'a/b',
    'a%2fb',
    'a--b',
    '-a',
    'a-',
    '한글',
  ]) {
    assert.notEqual(validatePageIdentity({ slug }), true)
    assert.throws(() => pagePublicPath({ slug }))
  }
})

test('reserved paths include system, internal and metadata route descendants', () => {
  for (const path of [
    '/',
    '/admin',
    '/admin/collections/pages',
    '/api/pages',
    '/_next/image',
    '/media/file.png',
    '/demo-login',
    '/pages/about',
    '/dictionary',
    '/dictionary/sage-green',
    '/my-color/result/quiz/a/b',
    '/gallery',
    '/stories?q=color',
    '/gallery/',
    '/sitemap.xml',
    '/robots.txt',
    '/opengraph-image/abc',
  ])
    assert.equal(isReservedPublicPath(path), true, path)
})

test('invalid and encoded internal paths cannot bypass reservation', () => {
  for (const path of [
    'https://example.com/admin',
    'admin',
    '//example.com',
    '/%61dmin/users',
    '/api%2fusers',
    '/news/../admin',
    '/news/%2e%2e/api',
    '/news\\admin',
    '/bad%',
    '/news//admin',
  ])
    assert.equal(isReservedPublicPath(path), true, path)
})

test('ordinary custom paths and similar prefixes are not reserved', () => {
  for (const path of [
    '/about',
    '/news/article',
    '/administration',
    '/apiary',
    '/dictionary-guide',
  ])
    assert.equal(isReservedPublicPath(path), false, path)
})
