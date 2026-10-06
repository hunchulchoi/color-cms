import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadTS } from './load-ts.mjs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const mock = (s) =>
  `data:text/javascript;base64,${Buffer.from(s).toString('base64')}`
globalThis.testReact = React
const { QuizExperience } = await loadTS('src/components/QuizExperience.tsx', {
  'next/navigation': mock('export const useRouter=()=>({push(){}})'),
  'next/image': mock(
    'export default function Image(props){return globalThis.testReact.createElement("img",props)}',
  ),
})
test('real quiz introduction renders CMS copy and image', () => {
  const html = renderToStaticMarkup(
    React.createElement(QuizExperience, {
      quiz: { slug: 'sample', options: [] },
      ui: {
        eyebrow: '운영자 퀴즈',
        introTitle: '새로운 시작',
        introDescription: '소개 내용',
        startLabel: '시작 버튼',
        introNote: '진행 안내',
        introEyebrow: '짧은 소개',
        orbitText: 'MY COLOR',
        disclaimer: '운영자 하단 안내',
      },
      introImage: {
        url: '/media/intro.png',
        alt: '퀴즈 시작 이미지',
        width: 500,
        height: 500,
      },
    }),
  )
  for (const text of [
    '운영자 퀴즈',
    '새로운 시작',
    '소개 내용',
    '시작 버튼',
    '진행 안내',
    '짧은 소개',
    '운영자 하단 안내',
    '퀴즈 시작 이미지',
  ])
    assert(html.includes(text), text)
  assert(!html.includes('지금의 당신은'))
})
test('sharing button receives CMS accessible action copy', async () => {
  const { ShareButton } = await loadTS('src/components/ShareButton.tsx')
  const html = renderToStaticMarkup(
    React.createElement(ShareButton, {
      title: '결과',
      text: '메시지',
      ui: { shareLabel: '친구에게 보내기' },
    }),
  )
  assert(html.includes('친구에게 보내기'))
})
test('CMS instruction, progress and calculation copy render without replacing question content', async () => {
  const reactURL = pathToFileURL(
    createRequire(import.meta.url).resolve('react'),
  ).href
  const { QuizExperience: Experience } = await loadTS(
    'src/components/QuizExperience.tsx',
    {
      react: mock(
        `export * from ${JSON.stringify(reactURL)};export function useState(value){return [globalThis.quizState.shift()??value,()=>{}]}export const useEffect=()=>{};export const useRef=()=>({current:null})`,
      ),
      'next/navigation': mock('export const useRouter=()=>({push(){}})'),
    },
  )
  const quiz = {
    slug: 'sample',
    prompt: '원래 첫 질문',
    options: [
      {
        optionKey: 'a',
        label: '첫 선택 이름',
        q2Prompt: '원래 두 번째 질문',
        q2Options: [{ optionKey: 'b', label: '두 번째 선택' }],
      },
    ],
  }
  const ui = {
    instruction: '운영 선택 안내',
    progressLabel: '선택 {step}',
    previousLabel: '앞 질문',
    restartLabel: '재시작',
    calculatingTitle: '운영 분석 제목',
    calculatingDescription: '운영 분석 안내',
  }
  for (const [step, expected] of [
    [
      'q1',
      ['원래 첫 질문', '첫 선택 이름', '운영 선택 안내', '선택 01', '재시작'],
    ],
    ['q2', ['원래 두 번째 질문', '두 번째 선택', '앞 질문', '선택 02']],
    ['calculating', ['운영 분석 제목', '운영 분석 안내']],
  ]) {
    globalThis.quizState = [step, 'a', 'b', false]
    const html = renderToStaticMarkup(
      React.createElement(Experience, { quiz, ui }),
    )
    for (const text of expected) assert(html.includes(text), text)
  }
})
test('unavailable embedded quiz uses managed empty state', async () => {
  const { FeatureElement } = await loadTS('src/components/FeatureElement.tsx', {
    'next/navigation': mock('export const useRouter=()=>({push(){}})'),
  })
  const html = renderToStaticMarkup(
    React.createElement(FeatureElement, {
      kind: 'Quiz',
      settings: {
        query: '',
        pageSize: 12,
        sort: 'newest',
        selectedIDs: '',
        quizSlug: '',
        quizUI: {
          emptyTitle: '새 퀴즈 준비',
          emptyDescription: '곧 만나요',
          emptyButton: '사전으로',
        },
      },
      initial: {
        kind: 'Quiz',
        quiz: null,
        totalDocs: 0,
        page: 1,
        totalPages: 1,
      },
    }),
  )
  for (const text of ['새 퀴즈 준비', '곧 만나요', '사전으로'])
    assert(html.includes(text), text)
})
