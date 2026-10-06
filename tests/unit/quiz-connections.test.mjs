import test from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
const stub = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
test('published quiz settings supply all UI and image slots with defaults', async () => {
  const { findQuizSettings } = await loadTS('src/lib/quiz-settings.ts', {
    '@/lib/content': stub(
      'export async function findSystemPage(key){globalThis.quizScreenKey=key;return globalThis.quizScreen}',
    ),
  })
  globalThis.quizScreen = {
    visualContent: {
      content: [
        {
          type: 'Quiz',
          props: {
            quizUI: { introTitle: '운영자 시작' },
            quizIntroImage: {
              id: 5,
              url: '/media/a.png',
              mimeType: 'image/png',
            },
          },
        },
      ],
    },
  }
  const settings = await findQuizSettings()
  assert.equal(globalThis.quizScreenKey, 'my-color')
  assert.equal(settings.ui.introTitle, '운영자 시작')
  assert.equal(settings.introImage.id, 5)
  globalThis.quizScreen = {
    visualContent: {
      content: [
        {
          type: 'Columns',
          props: {
            left: [],
            right: globalThis.quizScreen.visualContent.content,
          },
        },
      ],
    },
  }
  assert.equal((await findQuizSettings()).ui.introTitle, '운영자 시작')
  globalThis.quizScreen = null
  assert.equal((await findQuizSettings()).ui.startLabel, '나의 컬러 찾기')
})
test('result body, native sharing and metadata use the same CMS title and message', async () => {
  const color = {
    term: '햇살',
    slug: 'sun',
    colorCode: { hex: '#FFEEDD' },
    aliases: [],
  }
  globalThis.quizResult = { resultColor: color, resultMessage: '포근해요' }
  const { default: ResultPage, generateMetadata } = await loadTS(
    'src/app/(frontend)/my-color/result/[quiz]/[q1]/[q2]/page.tsx',
    {
      '@/lib/content': stub(
        'export async function findQuizResult(){return globalThis.quizResult}',
      ),
      '@/lib/quiz-settings': stub(
        'export async function findQuizSettings(){return {ui:{resultTitle:"운영 결과",resultMetaTitle:"오늘의 색 {color}",resultDescription:"선택: {message}",resultReadLabel:"사전 읽기",retryLabel:"다시 선택"},resultImage:null}}',
      ),
      '@/lib/site': stub(
        'export async function contentMetadata(input){return {title:input.title+" | 색의 기록",description:input.description}}',
      ),
      'next/navigation': stub(
        'export function notFound(){throw new Error("404")}',
      ),
      'next/image': stub('export default function Image(){return null}'),
    },
  )
  const props = {
    params: Promise.resolve({ quiz: 'sample', q1: 'a', q2: 'b' }),
  }
  const meta = await generateMetadata(props)
  assert.equal(meta.title, '오늘의 색 햇살 | 색의 기록')
  assert.equal(meta.description, '선택: 포근해요')
  const element = await ResultPage(props)
  const html = renderToStaticMarkup(element)
  for (const text of [
    '운영 결과',
    '햇살',
    '선택: 포근해요',
    '사전 읽기',
    '다시 선택',
  ])
    assert(html.includes(text), text)
  const share = element.props.children.find(
    (item) => item?.props?.className === 'result-actions',
  ).props.children[0]
  assert.equal(share.props.title, meta.title)
  assert.equal(share.props.text, meta.description)
})
test('share API passes the resolved result, CMS assets and matching title to the image renderer', async () => {
  const { GET } = await loadTS('src/app/(frontend)/api/quiz/share/route.ts', {
    '@/lib/content': stub(
      'export async function findQuizResult(){return globalThis.quizResult}',
    ),
    '@/lib/quiz-settings': stub(
      'export async function findQuizSettings(){return {ui:{resultMetaTitle:"오늘의 색 {color}",resultDescription:"선택: {message}"},shareImage:{id:5,url:"/media/share.png"}}}',
    ),
    '@/lib/site': stub(
      'export async function contentMetadata(input){return {title:input.title+" | 색의 기록"}}',
    ),
    '@/lib/share-image': stub(
      'export function shareImage(input){globalThis.shareInput=input;return new Response("png")}',
    ),
  })
  const response = await GET(
    new Request('http://local/api/quiz/share?quiz=sample&q1=a&q2=b'),
  )
  assert.equal(response.status, 200)
  assert.equal(globalThis.shareInput.title, '오늘의 색 햇살 | 색의 기록')
  assert.equal(globalThis.shareInput.message, '선택: 포근해요')
  assert.equal(globalThis.shareInput.term, '햇살')
  assert.equal(globalThis.shareInput.hex, '#FFEEDD')
  assert.equal(globalThis.shareInput.image.id, 5)
})
