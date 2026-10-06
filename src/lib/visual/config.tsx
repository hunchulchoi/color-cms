import type { Field } from '@puckeditor/core'
import NextImage from 'next/image'
import type { Media } from '@/payload-types'
import { mediaSrc } from '@/lib/media'
import { embedURL } from '@/lib/video'
import type { VisualConfig } from './types'
import { PAGE_TYPE_OPTIONS, SYSTEM_PAGE_OPTIONS } from '../page-model'
import { FeatureElement } from '@/components/FeatureElement'
import { FEATURE_DEFAULTS, type FeatureType } from './features'
import {
  DICTIONARY_UI,
  DICTIONARY_LABELS,
  type DictionaryUI,
} from '../dictionary-ui'
import { SCREEN_HEADINGS } from '../screen-heading'
import { ScreenHeadingView } from '@/components/ScreenHeadingView'
import { homeComponents } from './home-config'
import { QUIZ_UI, QUIZ_LABELS, type QuizUI } from '../quiz-ui'
import { listingUI, LISTING_LABELS, type ListingUI } from '../listing-ui'

const colorField: Field<string> = { type: 'text', label: '컬러 (#RRGGBB)' }
const mediaField: Field<Media | null> = {
  type: 'external',
  label: '미디어 선택',
  fetchList: async () => [],
}
const text = (label: string): Field<string> => ({
  type: 'text',
  label,
  contentEditable: true,
})
const number = (label: string, min: number, max: number): Field<number> => ({
  type: 'number',
  label,
  min,
  max,
})

export function createVisualConfig(
  media: Field<Media | null> = mediaField,
  color: Field<string> = colorField,
): VisualConfig {
  const optionalMedia = (label: string): Field<Media | null | undefined> => {
    if (media.type !== 'custom')
      return { ...media, label } as Field<Media | null | undefined>
    const field = { ...media, label }
    return {
      ...field,
      render: ({ value, onChange, ...props }) =>
        field.render({ ...props, field, value: value ?? null, onChange }),
    }
  }
  const feature = (
    kind: FeatureType,
    label: string,
  ): VisualConfig['components'][FeatureType] => ({
    label,
    fields: {
      title: { type: 'text', label: '섹션 제목' },
      description: { type: 'textarea', label: '섹션 소개' },
      emptyText: { type: 'textarea', label: '빈 결과 안내' },
      query: { type: 'text', label: '기본 검색어', visible: kind !== 'Quiz' },
      pageSize: {
        ...number('페이지당 표시 개수', 1, 48),
        visible: !['ColorSearch', 'Quiz'].includes(kind),
      },
      sort: {
        type: 'select',
        label: '목록 정렬',
        visible: !['ColorSearch', 'Quiz'].includes(kind),
        options: [
          { label: '최신 등록순', value: 'newest' },
          { label: '오래된 등록순', value: 'oldest' },
          { label: '이름순', value: 'title' },
          { label: '선별한 순서 (선택이 없으면 빈 목록)', value: 'selected' },
        ],
      },
      selectedIDs: {
        type: 'text',
        label: '선별 콘텐츠',
        visible: !['ColorSearch', 'Quiz'].includes(kind),
      },
      quizSlug: { type: 'text', label: '퀴즈 선택', visible: kind === 'Quiz' },
      ...(['GalleryFeed', 'PostFeed'].includes(kind)
        ? {
            listingUI: {
              type: 'object' as const,
              label: '목록 검색·분류·상태·버튼 문구',
              objectFields: Object.fromEntries(
                Object.entries(LISTING_LABELS).map(([name, label]) => [
                  name,
                  {
                    type: name === 'emptyText' ? 'textarea' : 'text',
                    label,
                    visible:
                      kind === 'GalleryFeed' ||
                      ![
                        'expandLabel',
                        'closeLabel',
                        'previousImage',
                        'nextImage',
                        'dialogLabel',
                      ].includes(name),
                  },
                ]),
              ) as Record<keyof ListingUI, Field<string>>,
            },
            categoryOrder: {
              type: 'text' as const,
              label: '카테고리 표시 순서',
            },
          }
        : {}),
      ...(kind === 'Quiz'
        ? {
            quizUI: {
              type: 'object' as const,
              label: '퀴즈 시작·질문·분석·결과·공유 문구',
              objectFields: Object.fromEntries(
                Object.entries(QUIZ_LABELS).map(([name, label]) => [
                  name,
                  {
                    type:
                      name.endsWith('Description') ||
                      [
                        'introTitle',
                        'orbitText',
                        'calculatingTitle',
                        'resultTitle',
                      ].includes(name)
                        ? 'textarea'
                        : 'text',
                    label,
                  },
                ]),
              ) as Record<keyof QuizUI, Field<string>>,
            },
            quizIntroImage: optionalMedia('퀴즈 시작 이미지 (선택)'),
            quizCalculatingImage: optionalMedia('분석 이미지 (선택)'),
            quizResultImage: optionalMedia('결과 배너 (선택)'),
            quizShareImage: optionalMedia('결과 공유 카드 이미지 (선택)'),
          }
        : {}),
      ...(kind === 'ColorSearch'
        ? {
            dictionaryUI: {
              type: 'object' as const,
              label: '사전 검색·상세 화면 문구',
              objectFields: Object.fromEntries(
                Object.entries(DICTIONARY_LABELS).map(([name, label]) => [
                  name,
                  {
                    type: [
                      'recommendations',
                      'emptyText',
                      'errorText',
                    ].includes(name)
                      ? 'textarea'
                      : 'text',
                    label,
                  },
                ]),
              ) as Record<keyof DictionaryUI, Field<string>>,
            },
          }
        : {}),
    },
    defaultProps: {
      ...FEATURE_DEFAULTS,
      ...(kind === 'GalleryFeed' || kind === 'PostFeed'
        ? { listingUI: listingUI(undefined, kind), categoryOrder: '' }
        : {}),
      ...(kind === 'Quiz'
        ? {
            quizUI: { ...QUIZ_UI },
            quizIntroImage: null,
            quizCalculatingImage: null,
            quizResultImage: null,
            quizShareImage: null,
          }
        : {}),
      ...(kind === 'ColorSearch' ? { dictionaryUI: { ...DICTIONARY_UI } } : {}),
    },
    render: (settings) => <FeatureElement kind={kind} settings={settings} />,
  })
  return {
    categories: {
      home: {
        title: '홈 화면 섹션',
        components: [
          'HomeHero',
          'HomeStrip',
          'HomeCollection',
          'HomePromotion',
        ],
      },
      content: {
        title: '콘텐츠',
        components: [
          'ScreenHeading',
          'Hero',
          'Body',
          'Image',
          'Gallery',
          'Link',
        ],
      },
      layout: { title: '레이아웃', components: ['Columns', 'Spacer'] },
      features: {
        title: '공개 기능·콘텐츠 목록',
        components: [
          'ColorSearch',
          'ColorList',
          'Quiz',
          'GalleryFeed',
          'PostFeed',
        ],
      },
    },
    root: {
      label: '페이지 설정',
      fields: {
        title: { type: 'text', label: '페이지 제목' },
        slug: { type: 'text', label: 'URL 이름' },
        pageType: {
          type: 'select',
          label: '페이지 종류',
          options: PAGE_TYPE_OPTIONS,
        },
        systemKey: {
          type: 'select',
          label: '연결된 기능 화면',
          options: [
            { label: '일반 콘텐츠', value: '' },
            ...SYSTEM_PAGE_OPTIONS,
          ],
        },
        postCategory: { type: 'text', label: '포스트 카테고리' },
        category: { type: 'text', label: '카테고리' },
        layoutType: {
          type: 'select',
          label: '디자인 템플릿',
          options: [
            { label: '헤드라인·그리드', value: 'layout-hero-grid' },
            { label: '아티클', value: 'layout-split-article' },
            { label: '비주얼 쇼케이스', value: 'layout-visual-showcase' },
            { label: '타임라인', value: 'layout-timeline' },
          ],
        },
        tags: { type: 'text', label: '태그 (쉼표로 구분)' },
        featuredImage: { ...media, label: '대표 이미지' },
        metaTitle: { type: 'text', label: '검색 제목' },
        metaDescription: { type: 'textarea', label: '검색 설명' },
        ogImage: { ...media, label: '공유 이미지' },
      },
      render: ({
        children,
        title,
        category,
        layoutType,
        featuredImage,
        pageType,
        systemKey,
      }) =>
        pageType === 'system' && systemKey === 'home' ? (
          <main className="home-visual-content">{children}</main>
        ) : (
          <main className={`shell content-page ${layoutType}`}>
            <div className="breadcrumb">홈 / {category || '아카이브'}</div>
            <header className="content-heading">
              <span className="eyebrow">{category || 'JOURNAL'}</span>
              <h1>{title || '새 페이지'}</h1>
            </header>
            {featuredImage?.url && (
              <figure className="content-cover">
                <NextImage
                  src={mediaSrc(featuredImage)}
                  alt={featuredImage.alt}
                  width={featuredImage.width || 1200}
                  height={featuredImage.height || 800}
                  sizes="(max-width: 700px) 100vw, 1100px"
                />
              </figure>
            )}
            <div className="visual-content">{children}</div>
          </main>
        ),
    },
    components: {
      ...homeComponents(media, color),
      ScreenHeading: {
        label: '기능 화면 제목·배너',
        fields: {
          headline: { type: 'text', label: '화면 제목' },
          subtitle: { type: 'textarea', label: '화면 소개' },
          eyebrow: { type: 'text', label: '영문 보조 문구' },
          indexLabel: { type: 'text', label: '우측 작은 문구' },
          image: { ...media, label: '화면 배너 (선택)' },
          backgroundColor: { ...color, label: '배경색' },
          textColor: { ...color, label: '본문색' },
        },
        defaultProps: SCREEN_HEADINGS.dictionary,
        render: (settings) => <ScreenHeadingView {...settings} />,
      },
      ColorSearch: feature('ColorSearch', '컬러 사전 검색'),
      ColorList: feature('ColorList', '컬러 목록'),
      Quiz: feature('Quiz', '나의 컬러 퀴즈'),
      GalleryFeed: feature('GalleryFeed', '갤러리 목록·확대'),
      PostFeed: feature('PostFeed', '포스트 목록'),
      Hero: {
        label: '헤드라인',
        fields: {
          headline: text('헤드라인'),
          subtitle: {
            type: 'textarea',
            label: '소개 문구',
            contentEditable: true,
          },
          eyebrow: text('작은 제목'),
          image: media,
          backgroundColor: { ...color, label: '배경 컬러' },
          textColor: { ...color, label: '글자 컬러' },
          align: {
            type: 'radio',
            label: '정렬',
            options: [
              { label: '왼쪽', value: 'left' },
              { label: '가운데', value: 'center' },
              { label: '오른쪽', value: 'right' },
            ],
          },
          headlineSize: number('제목 크기', 20, 80),
          padding: number('안쪽 여백', 0, 120),
        },
        defaultProps: {
          headline: '새로운 색의 이야기',
          subtitle: '당신의 이야기를 이곳에 적어주세요.',
          eyebrow: 'COLOR ARCHIVE JOURNAL',
          image: null,
          backgroundColor: '#E8E7DE',
          textColor: '#292D28',
          align: 'left',
          padding: 52,
          headlineSize: 38,
        },
        render: ({
          headline,
          subtitle,
          eyebrow,
          image,
          backgroundColor,
          textColor,
          align,
          padding,
          headlineSize,
        }) => (
          <section
            className="content-hero visual-hero"
            style={
              {
                backgroundColor,
                color: textColor,
                textAlign: align,
                '--visual-padding': `${padding}px`,
              } as React.CSSProperties
            }
          >
            <div>
              <span className="eyebrow" style={{ color: textColor }}>
                {eyebrow}
              </span>
              <h2
                style={
                  {
                    '--visual-heading-size': `${headlineSize}px`,
                  } as React.CSSProperties
                }
              >
                {headline}
              </h2>
              <p style={{ color: textColor }}>{subtitle}</p>
            </div>
            {image && (
              <NextImage
                sizes="(max-width: 640px) 100vw, 50vw"
                src={mediaSrc(image)}
                alt={image.alt}
                width={image.width || 800}
                height={image.height || 600}
              />
            )}
          </section>
        ),
      },
      Body: {
        label: '본문',
        fields: {
          content: { type: 'richtext', label: '본문', contentEditable: true },
          textColor: { ...color, label: '글자 컬러' },
          backgroundColor: { ...color, label: '배경 컬러' },
          fontSize: number('글자 크기', 12, 36),
          padding: number('안쪽 여백', 0, 120),
        },
        defaultProps: {
          content: '<p>이곳을 클릭하고 이야기를 적어보세요.</p>',
          textColor: '#292D28',
          backgroundColor: '#F7F6F2',
          fontSize: 16,
          padding: 0,
        },
        render: ({
          content,
          textColor,
          backgroundColor,
          fontSize,
          padding,
        }) => (
          <section
            className="prose visual-body"
            style={
              {
                color: textColor,
                backgroundColor,
                fontSize,
                '--visual-padding': `${padding}px`,
              } as React.CSSProperties
            }
          >
            {content}
          </section>
        ),
      },
      Image: {
        label: '이미지·영상',
        fields: {
          media,
          caption: text('캡션'),
          height: number('높이 (0: 원본 비율)', 0, 900),
          fit: {
            type: 'select',
            label: '맞춤',
            options: [
              { label: '채우기', value: 'cover' },
              { label: '전체 보기', value: 'contain' },
            ],
          },
          radius: number('모서리 둥글기', 0, 80),
        },
        defaultProps: {
          media: null,
          caption: '',
          height: 0,
          fit: 'cover',
          radius: 0,
        },
        render: ({ media: image, caption, height, fit, radius }) => (
          <figure className="content-media visual-media">
            {image ? (
              image.mimeType?.startsWith('video/') ? (
                <video
                  src={mediaSrc(image)}
                  controls
                  preload="metadata"
                  aria-label={image.alt}
                  style={{
                    width: '100%',
                    height: height || 'auto',
                    objectFit: fit,
                    borderRadius: radius,
                  }}
                />
              ) : (
                <NextImage
                  sizes="(max-width: 640px) 100vw, 50vw"
                  src={mediaSrc(image)}
                  alt={image.alt}
                  width={image.width || 800}
                  height={image.height || 600}
                  style={{
                    width: '100%',
                    height: height || 'auto',
                    objectFit: fit,
                    borderRadius: radius,
                  }}
                />
              )
            ) : (
              <div className="visual-image-empty">
                이미지를 선택하거나 업로드하세요
              </div>
            )}
            <figcaption>{caption}</figcaption>
          </figure>
        ),
      },
      Gallery: {
        label: '갤러리·영상 링크',
        fields: {
          images: {
            type: 'array',
            label: '미디어 목록',
            arrayFields: { media },
            getItemSummary: (item) => item.media?.alt || '이미지 선택',
          },
          videoURL: { type: 'text', label: 'YouTube·Vimeo 링크' },
          caption: text('캡션'),
        },
        defaultProps: { images: [], videoURL: '', caption: '' },
        render: ({ images, videoURL, caption }) => {
          const embed = videoURL ? embedURL(videoURL) : null
          return (
            <figure className="content-media">
              <div className="content-media-grid">
                {images.map(({ media: item }, index) =>
                  item ? (
                    item.mimeType?.startsWith('video/') ? (
                      <video
                        key={index}
                        src={mediaSrc(item)}
                        controls
                        preload="metadata"
                        aria-label={item.alt}
                      />
                    ) : (
                      <NextImage
                        key={index}
                        sizes="(max-width: 640px) 100vw, 50vw"
                        src={mediaSrc(item)}
                        alt={item.alt}
                        width={item.width || 800}
                        height={item.height || 600}
                      />
                    )
                  ) : (
                    <div key={index} className="visual-image-empty">
                      이미지 선택
                    </div>
                  ),
                )}
              </div>
              {embed && (
                <iframe
                  src={embed}
                  title={
                    typeof caption === 'string' && caption
                      ? caption
                      : '관련 영상'
                  }
                  loading="lazy"
                  allow="fullscreen; picture-in-picture"
                  allowFullScreen
                />
              )}
              <figcaption>{caption}</figcaption>
            </figure>
          )
        },
      },
      Link: {
        label: '링크 카드',
        fields: {
          title: text('제목'),
          url: { type: 'text', label: '링크 URL' },
          description: {
            type: 'textarea',
            label: '설명',
            contentEditable: true,
          },
          backgroundColor: { ...color, label: '배경 컬러' },
          textColor: { ...color, label: '글자 컬러' },
          padding: number('안쪽 여백', 12, 80),
        },
        defaultProps: {
          title: '더 알아보기',
          url: 'https://example.com',
          description: '링크를 소개하는 문구를 적어주세요.',
          backgroundColor: '#EDECE5',
          textColor: '#292D28',
          padding: 32,
        },
        render: ({
          title,
          url,
          description,
          backgroundColor,
          textColor,
          padding,
        }) => (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="content-outlink"
            style={{ backgroundColor, color: textColor, padding }}
          >
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
            <span aria-label="새 창으로 열기">↗</span>
          </a>
        ),
      },
      Columns: {
        label: '2단 레이아웃',
        fields: {
          left: { type: 'slot' },
          right: { type: 'slot' },
          ratio: {
            type: 'select',
            label: '열 비율',
            options: [
              { label: '1 : 1', value: 'equal' },
              { label: '2 : 1', value: 'wide-left' },
              { label: '1 : 2', value: 'wide-right' },
            ],
          },
          gap: number('열 사이 간격', 0, 80),
        },
        defaultProps: { left: [], right: [], ratio: 'equal', gap: 24 },
        render: ({ left: Left, right: Right, ratio, gap }) => (
          <div
            className={`visual-columns visual-columns-${ratio}`}
            style={{ gap }}
          >
            <Left />
            <Right />
          </div>
        ),
      },
      Spacer: {
        label: '여백',
        fields: { height: number('높이', 8, 240) },
        defaultProps: { height: 48 },
        render: ({ height }) => (
          <div
            className="visual-spacer"
            style={{ height }}
            aria-hidden="true"
          />
        ),
      },
    },
  }
}
