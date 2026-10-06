import type { Field } from '@puckeditor/core'
import type { Media } from '@/payload-types'
import type { VisualConfig } from './types'
import type { HomeBase, HomeType } from './home'
import { HOME_HERO, HOME_STRIP, HOME_COLLECTION, HOME_PROMOTION } from './home'
import type { NavigationLink } from '../navigation-model'
import { SYSTEM_PAGE_OPTIONS } from '../page-model'
import { HomeHero, HomeStrip, HomePromotion } from '@/components/HomeSections'
import { HomeCollectionPreview } from '@/components/HomeCollectionPreview'

export function homeComponents(
  media: Field<Media | null>,
  color: Field<string>,
): Pick<VisualConfig['components'], HomeType> {
  const text = (label: string): Field<string> => ({ type: 'text', label })
  const area = (label: string): Field<string> => ({ type: 'textarea', label })
  const show: Field<HomeBase['visible']> = {
    type: 'radio',
    label: '섹션 노출',
    options: [
      { label: '표시', value: 'show' },
      { label: '숨김', value: 'hide' },
    ],
  }
  const base = {
    visible: show,
    backgroundColor: { ...color, label: '배경색' },
    textColor: { ...color, label: '본문색' },
    spacing: {
      type: 'select' as const,
      label: '섹션 여백',
      options: [
        { label: '기존 디자인', value: 'default' },
        { label: '좁게', value: 'compact' },
        { label: '넓게', value: 'spacious' },
      ],
    },
  }
  const link = (label: string): Field<NavigationLink> => ({
    type: 'object',
    label,
    objectFields: {
      label: { type: 'text', label: '버튼 문구' },
      visible: {
        type: 'radio',
        label: '버튼 노출',
        options: [
          { label: '표시', value: true },
          { label: '숨김', value: false },
        ],
      },
      targetType: {
        type: 'select',
        label: '연결 유형',
        options: [
          { label: '기능 화면', value: 'system' },
          { label: '페이지', value: 'page' },
          { label: '외부', value: 'external' },
        ],
      },
      systemKey: {
        type: 'select',
        label: '기능 화면',
        options: SYSTEM_PAGE_OPTIONS,
      },
      page: { type: 'number', label: '연결할 공개 페이지', min: 1 },
      url: { type: 'text', label: '외부 HTTP/HTTPS 주소' },
      newTab: {
        type: 'radio',
        label: '새 창',
        options: [
          { label: '현재 창', value: false },
          { label: '새 창', value: true },
        ],
      },
    },
  })
  return {
    HomeHero: {
      label: '홈 히어로·배너',
      fields: {
        ...base,
        eyebrow: text('상단 문구'),
        headline: area('제목 (줄바꿈 가능)'),
        punctuation: text('제목 끝 강조 기호'),
        subtitle: area('소개'),
        visual: {
          type: 'radio',
          label: '비주얼 유형',
          options: [
            { label: '추상 컬러 아트', value: 'art' },
            { label: '이미지', value: 'image' },
          ],
        },
        image: { ...media, label: '배너 이미지' },
        imageFit: {
          type: 'radio',
          label: '이미지 맞춤',
          options: [
            { label: '채우기', value: 'cover' },
            { label: '전체 보기', value: 'contain' },
          ],
        },
        primary: link('주요 버튼'),
        secondary: link('보조 버튼'),
        footnoteLabel: text('하단 작은 제목'),
        footnoteText: text('하단 설명'),
        artBackgroundColor: { ...color, label: '아트 배경색' },
        greenColor: { ...color, label: '첫 번째 원 색상' },
        yellowColor: { ...color, label: '두 번째 원 색상' },
        peachColor: { ...color, label: '세 번째 원 색상' },
        greenLabel: text('첫 번째 컬러 이름'),
        peachLabel: text('세 번째 컬러 이름'),
        artCaption: text('아트 캡션'),
        artNote: text('아트 메모'),
      },
      defaultProps: HOME_HERO,
      render: (settings) => <HomeHero settings={settings} />,
    },
    HomeStrip: {
      label: '홈 소개 띠',
      fields: {
        ...base,
        label: text('작은 제목'),
        description: area('소개 문구'),
        symbol: text('장식 기호'),
      },
      defaultProps: HOME_STRIP,
      render: (settings) => <HomeStrip settings={settings} />,
    },
    HomeCollection: {
      label: '홈 추천 목록',
      fields: {
        ...base,
        kind: {
          type: 'select',
          label: '콘텐츠 종류',
          options: [
            { label: '컬러', value: 'colors' },
            { label: '포스트', value: 'posts' },
            { label: '갤러리', value: 'gallery' },
          ],
        },
        eyebrow: text('작은 제목'),
        title: text('섹션 제목'),
        description: area('소개'),
        link: link('전체 목록 버튼'),
        mode: {
          type: 'radio',
          label: '선정 방식',
          options: [
            { label: '자동 선정', value: 'auto' },
            { label: '수동 선정', value: 'manual' },
          ],
        },
        selectedIDs: text('수동 선정 콘텐츠'),
        category: text('자동 선정 카테고리'),
        sort: {
          type: 'select',
          label: '자동 정렬',
          options: [
            { label: '최신 등록순', value: 'newest' },
            { label: '오래된 등록순', value: 'oldest' },
            { label: '이름순', value: 'title' },
          ],
        },
        count: {
          type: 'number',
          label: '표시 개수 (전체 목록 제한과 별개)',
          min: 1,
          max: 48,
        },
        showCounts: { ...show, label: '전체 공개 콘텐츠 집계' },
        emptyText: area('빈 목록 안내'),
      },
      defaultProps: HOME_COLLECTION,
      resolveData: (data, { lastData }) =>
        lastData && lastData.props.kind !== data.props.kind
          ? { ...data, props: { ...data.props, selectedIDs: '', category: '' } }
          : data,
      render: (settings) => <HomeCollectionPreview settings={settings} />,
    },
    HomePromotion: {
      label: '홈 퀴즈·갤러리 소개 / 배너',
      fields: {
        ...base,
        variant: {
          type: 'select',
          label: '디자인',
          options: [
            { label: '퀴즈 소개', value: 'quiz' },
            { label: '갤러리 소개', value: 'gallery' },
            { label: '이미지 배너', value: 'banner' },
          ],
        },
        eyebrow: text('작은 제목'),
        title: area('제목'),
        description: area('소개'),
        indexLabel: text('우측 작은 문구'),
        link: link('이동 버튼'),
        image: { ...media, label: '소개 이미지 (없으면 기존 컬러 아트)' },
      },
      defaultProps: HOME_PROMOTION,
      render: (settings) => <HomePromotion settings={settings} />,
    },
  }
}
