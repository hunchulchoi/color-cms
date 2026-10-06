import { getPayload } from 'payload'
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import config from '../src/payload.config'
import type { Dictionary, Page } from '../src/payload-types'

const payload = await getPayload({ config })
function richText(
  paragraphs: string[],
): NonNullable<Dictionary['description']> {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        version: 1,
        format: '',
        indent: 0,
        direction: null,
        children: [
          {
            type: 'text',
            text,
            version: 1,
            format: 0,
            detail: 0,
            mode: 'normal',
            style: '',
          },
        ],
      })),
    },
  }
}
const colors = [
  [
    'sage-green',
    '세이지 그린',
    '#A8B3A0',
    ['Sage', '초록', '숲', '차분함'],
    '바람이 잠시 쉬어가는 잎의 색.',
    '한 걸음 천천히 걷고 싶은 날의 초록입니다. 눈에 힘을 주지 않고 바라볼 수 있는 색, 곁에 오래 두어도 편안한 색을 떠올리며 기록했습니다.',
  ],
  [
    'peach-dust',
    '피치 더스트',
    '#D9A38F',
    ['Peach', '복숭아', '노을', '따뜻함'],
    '저녁 햇살이 남긴 부드러운 온기.',
    '빛이 사라지기 직전의 창가를 떠올립니다. 선명한 주황도, 연한 분홍도 아닌 그 사이의 색은 하루의 끝을 조용하게 감싸줍니다.',
  ],
  [
    'butter-yellow',
    '버터 옐로',
    '#E8CF99',
    ['Butter', '노랑', '햇살', '활기'],
    '햇살을 얇게 펴 바른 아침.',
    '따뜻한 빵 위에 스며드는 버터처럼 빛이 천천히 번집니다. 너무 눈부시지 않은 노랑은 작은 기쁨을 시작하기에 알맞은 색입니다.',
  ],
  [
    'deep-sea',
    '심해 블루',
    '#526B80',
    ['Deep sea', '심해', '파랑', '바다', '고요'],
    '깊고 잔잔한 바다의 한가운데.',
    '수면 아래로 내려갈수록 소리가 멀어지는 장면을 떠올립니다. 마음이 분주할 때도 이 파랑은 생각을 하나씩 정리할 시간을 내어줍니다.',
  ],
  [
    'forest-green',
    '포레스트 그린',
    '#65775A',
    ['Forest', '초록', '숲', '안정'],
    '숲의 그늘에 쌓이는 느린 시간.',
    '나무 사이의 그늘은 검정이 아니라 여러 겹의 초록으로 보이기도 합니다. 깊이를 가진 초록을 따라 시선을 옮기면 익숙한 풍경에서도 새로운 결이 발견됩니다.',
  ],
  [
    'cloud-blue',
    '클라우드 블루',
    '#A0B6C5',
    ['Cloud', '파랑', '하늘', '구름', '여유'],
    '구름 사이로 열린 작은 하늘.',
    '흐린 날에도 하늘에는 파랑이 남아 있습니다. 바쁜 생각 사이에 잠깐 생기는 빈칸처럼, 이 색은 마음에 작은 여백을 그려줍니다.',
  ],
  [
    'lavender-mist',
    '라벤더 미스트',
    '#B6AEC0',
    ['Lavender', '보라', '안개', '상상'],
    '꿈과 현실 사이를 잇는 옅은 보라.',
    '보라에 회색을 조금 섞어 낮은 목소리의 색을 만들었습니다. 아직 말로 설명할 수 없는 생각이나 상상을 적어두고 싶은 순간에 어울립니다.',
  ],
  [
    'terracotta',
    '테라코타',
    '#B77E66',
    ['Terracotta', '흙', '주황', '도자기'],
    '손끝에 남아 있는 흙의 온도.',
    '잘 마른 흙과 오래 쓴 화분에서 발견한 색입니다. 작은 차이와 흔적이 쌓여 풍경을 만든다는 생각을 담아, 매끈하지 않은 따뜻함으로 기록했습니다.',
  ],
  [
    'oat-cream',
    '오트 크림',
    '#DFD7C6',
    ['Oat', '베이지', '곡물', '여백'],
    '무엇이든 시작할 수 있는 포근한 바탕.',
    '색이 없다고 생각한 곳에도 미세한 온도가 있습니다. 흰색보다 조금 따뜻한 바탕은 다른 색들이 자신의 이야기를 할 수 있도록 한발 뒤로 물러납니다.',
  ],
  [
    'rose-petal',
    '로즈 페탈',
    '#CFA6AA',
    ['Rose', '분홍', '꽃', '다정함'],
    '꽃잎의 가장자리처럼 조용한 다정함.',
    '가까이서 본 꽃잎의 색은 생각보다 담백합니다. 눈에 띄기보다 오래 곁에 머무는 분홍을 떠올리며, 작은 호의의 순간을 이 색에 담았습니다.',
  ],
  [
    'charcoal',
    '차콜 그레이',
    '#525650',
    ['Charcoal', '회색', '밤', '집중'],
    '흩어진 생각을 모아주는 단단한 그늘.',
    '깊은 회색은 다른 색을 가리는 대신 또렷하게 보여줍니다. 조용한 배경이 필요할 때, 한 가지 일에 시선을 모으고 싶을 때 생각나는 색입니다.',
  ],
  [
    'amber-light',
    '앰버 라이트',
    '#CAA66D',
    ['Amber', '황금', '빛', '가을'],
    '가을 오후에 오래 머무는 빛.',
    '낮아진 햇살이 나무 바닥을 지나가는 장면을 담았습니다. 시간의 흐름을 눈으로 볼 수 있다면 이런 빛에 가까울 것 같다는 생각으로 남긴 색입니다.',
  ],
] as const

try {
  const dictionary: Dictionary[] = []
  for (const [slug, term, hex, aliases, summary, story] of colors) {
    const existing = await payload.find({
      collection: 'dictionary',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    dictionary.push(
      existing.docs[0] ||
        (await payload.create({
          collection: 'dictionary',
          data: {
            slug,
            term,
            colorCode: { hex },
            aliases: aliases.map((alias) => ({ alias })),
            summary,
            description: richText([
              story,
              '이 컬러는 색의 기록을 위해 만든 창작 팔레트입니다. 화면의 밝기와 설정에 따라 실제 보이는 색은 조금 달라질 수 있습니다.',
            ]),
            relatedLinks: [
              {
                title: '색을 관찰하고 기록하는 방법',
                url: 'https://en.wikipedia.org/wiki/Color',
                sourceName: 'Wikipedia · Color',
              },
            ],
            _status: 'published',
          },
        })),
    )
  }
  const options = [
    { optionKey: 'morning', label: '느긋한 아침, 창가에 머무는 햇살' },
    { optionKey: 'forest', label: '바람이 스치는 초록의 산책길' },
    { optionKey: 'sunset', label: '하루가 천천히 내려앉는 저녁' },
    { optionKey: 'night', label: '오롯이 나에게 집중하는 조용한 밤' },
  ]
  const existingQuiz = await payload.find({
    collection: 'quiz-questions',
    where: { slug: { equals: 'your-moment' } },
    limit: 1,
  })
  const quiz =
    existingQuiz.docs[0] ||
    (await payload.create({
      collection: 'quiz-questions',
      data: {
        title: '지금의 나를 닮은 색',
        slug: 'your-moment',
        prompt: '지금 당신의 마음이 가장 머무는 장면은?',
        options,
        _status: 'published',
      },
    }))
  const branches = [
    [
      'morning',
      '그 아침을 채워줄 작은 즐거움은?',
      ['따뜻한 차와 책 한 페이지', '창밖을 바라보며 듣는 경쾌한 음악'],
      [8, 2],
      [
        '작은 여백을 아끼는 당신에게 포근한 오트 크림을 건넵니다. 서두르지 않는 마음이 일상의 결을 더 선명하게 보여줄 거예요.',
        '소소한 기쁨을 발견하는 당신은 부드러운 햇살 같은 버터 옐로입니다. 오늘도 작은 시작을 가볍게 즐겨보세요.',
      ],
    ],
    [
      'forest',
      '산책길 끝에서 만나고 싶은 풍경은?',
      ['나무가 깊게 드리운 고요한 숲', '하늘이 넓게 열리는 작은 언덕'],
      [4, 0],
      [
        '자신만의 속도를 지키는 당신은 포레스트 그린입니다. 깊은 그늘처럼 흔들리지 않는 편안함을 주변에도 전해줄 거예요.',
        '사람과 풍경 사이에서 균형을 찾는 당신은 세이지 그린입니다. 부드러운 시선이 새로운 길을 발견하게 해줄 거예요.',
      ],
    ],
    [
      'sunset',
      '저녁의 온기를 누구와 나누고 싶나요?',
      ['마음이 맞는 사람과 짧은 대화', '익숙한 공간에서 혼자만의 기록'],
      [9, 1],
      [
        '작은 다정함을 오래 기억하는 당신은 로즈 페탈입니다. 조용한 한마디가 누군가에게 따뜻한 장면으로 남을 거예요.',
        '순간의 감각을 소중히 담는 당신은 피치 더스트입니다. 하루가 남긴 부드러운 온기를 오늘의 기록으로 남겨보세요.',
      ],
    ],
    [
      'night',
      '나만의 시간을 어떤 방식으로 보내고 싶나요?',
      ['깊이 생각하며 내일을 그려보기', '상상 속 장면을 자유롭게 펼쳐보기'],
      [3, 6],
      [
        '마음의 깊이를 탐색하는 당신은 심해 블루입니다. 고요한 곳에서 차분히 찾은 답이 당신의 다음 걸음을 단단하게 만들어줄 거예요.',
        '정해진 경계 너머를 상상하는 당신은 라벤더 미스트입니다. 아직 이름 없는 생각에도 새로운 색이 기다리고 있어요.',
      ],
    ],
  ] as const
  for (const [key, q2Prompt, labels, indices, messages] of branches) {
    const existing = await payload.find({
      collection: 'quiz-rules',
      where: { branchKey: { equals: `${quiz.id}:${key}` } },
      limit: 1,
    })
    if (!existing.docs.length)
      await payload.create({
        collection: 'quiz-rules',
        data: {
          question: quiz.id,
          q1OptionKey: key,
          q2Prompt,
          q2Options: labels.map((label, i) => ({
            optionKey: `choice-${i + 1}`,
            label,
            resultColor: dictionary[indices[i]].id,
            resultMessage: messages[i],
          })),
          _status: 'published',
        },
      })
  }
  const categories = []
  for (const [slug, title] of [
    ['nature', '자연의 색'],
    ['moments', '일상의 색'],
    ['study', '컬러 스터디'],
  ]) {
    const existing = await payload.find({
      collection: 'gallery-categories',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    categories.push(
      existing.docs[0] ||
        (await payload.create({
          collection: 'gallery-categories',
          data: { title, slug },
        })),
    )
  }
  await mkdir('public/art', { recursive: true })
  const artworks = [
    [
      'quiet-forest',
      '초록이 겹치는 시간',
      '겹겹의 잎과 그늘을 기하학적인 형태로 기록했습니다.',
      0,
      '#E4E6D9',
      '#A8B3A0',
      '#65775A',
    ],
    [
      'warm-window',
      '오후의 창가',
      '한낮을 지나며 길어진 햇살과 부드러운 그림자.',
      1,
      '#E9DECA',
      '#E8CF99',
      '#CAA66D',
    ],
    [
      'peach-horizon',
      '노을의 가장자리',
      '빛과 하늘 사이, 어느 쪽에도 속하지 않는 순간.',
      0,
      '#E9D7CC',
      '#D9A38F',
      '#B77E66',
    ],
    [
      'blue-rhythm',
      '파랑의 리듬',
      '바다를 바라볼 때 느껴지는 간격과 느린 반복.',
      2,
      '#D9E2E4',
      '#A0B6C5',
      '#526B80',
    ],
    [
      'small-balance',
      '작은 균형',
      '서로 다른 두 색이 하나의 장면에 머무는 방식.',
      2,
      '#E5E1D6',
      '#B6AEC0',
      '#65775A',
    ],
    [
      'soft-morning',
      '부드러운 아침',
      '하얀 바탕 위에 내려앉은 작은 빛의 조각들.',
      1,
      '#EDE8DD',
      '#DFD7C6',
      '#CFA6AA',
    ],
  ] as const
  for (let index = 0; index < artworks.length; index++) {
    const [slug, title, caption, category, background, primary, secondary] =
      artworks[index]
    const composition =
      index % 3 === 0
        ? `<circle cx="230" cy="290" r="230" fill="${primary}"/><circle cx="400" cy="470" r="190" fill="${secondary}"/><circle cx="180" cy="590" r="110" fill="${background}"/>`
        : index % 3 === 1
          ? `<rect x="95" y="110" width="200" height="530" fill="${primary}"/><rect x="305" y="110" width="200" height="530" fill="${secondary}"/><path d="M0 800L600 390V800Z" fill="${background}" opacity=".45"/>`
          : `<path d="M80 670V270a220 220 0 0 1 440 0v400Z" fill="${primary}"/><path d="M180 670V370a120 120 0 0 1 240 0v300Z" fill="${secondary}"/><circle cx="300" cy="160" r="50" fill="${background}"/>`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="${background}"/>${composition}<rect x="30" y="30" width="540" height="740" fill="none" stroke="${secondary}" opacity=".18"/><path d="M50 735H550" stroke="${secondary}" opacity=".25"/></svg>`
    await writeFile(`public/art/${slug}.svg`, svg)
    const filename = `${slug}.png`
    const existingMedia = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
    })
    const data = await sharp(Buffer.from(svg)).png().toBuffer()
    const media =
      existingMedia.docs[0] ||
      (await payload.create({
        collection: 'media',
        data: { alt: title, caption },
        file: {
          data,
          mimetype: 'image/png',
          name: filename,
          size: data.length,
        },
      }))
    const existing = await payload.find({
      collection: 'galleries',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    if (!existing.docs.length)
      await payload.create({
        collection: 'galleries',
        data: {
          slug,
          title,
          caption,
          category: categories[category].id,
          images: [{ image: media.id, caption }],
          tags: [{ tag: '컬러 아트' }],
          _status: 'published',
        },
      })
  }
  const pages = [
    [
      'about',
      '색의 기록에 오신 것을 환영합니다',
      '아카이브 소개',
      '일상에서 발견한 색, 오래 남기고 싶은 순간.',
      '#A8B3A0',
      [
        '색의 기록은 일상의 장면을 색으로 모으는 작은 아카이브입니다. 창가의 빛, 산책길의 그늘, 마음에 남은 저녁처럼 익숙한 풍경에서 새로운 색의 이름을 찾아봅니다.',
        '컬러 사전에서는 이름과 키워드로 색을 찾고, 나의 컬러 찾기에서는 두 번의 선택으로 오늘의 취향을 만날 수 있습니다. 갤러리와 색의 이야기는 관찰한 장면을 함께 읽고 나누는 공간입니다.',
      ],
    ],
    [
      'philosophy',
      '익숙한 풍경을 새로운 시선으로',
      '아카이브 소개',
      '정확한 정답보다, 서로 다른 감각의 기록.',
      '#E8CF99',
      [
        '같은 색도 누구에게는 아침이고 누구에게는 저녁일 수 있습니다. 우리는 하나의 의미를 정하기보다 여러 감각이 겹치는 자리를 기록하려 합니다.',
        '색을 잘 알아야만 즐길 수 있는 공간은 아닙니다. 마음이 가는 색을 고르고 그 이유를 잠깐 생각해보는 것만으로도, 어제와는 다른 일상을 발견할 수 있습니다.',
      ],
    ],
    [
      'collecting',
      '색을 모으는 세 가지 방법',
      '아카이브 소개',
      '바라보기, 이름 붙이기, 기억하기.',
      '#D9A38F',
      [
        '먼저 자주 지나치는 풍경을 천천히 바라봅니다. 큰 면적의 색부터 작은 부분의 차이까지, 익숙한 장면을 낯선 듯 관찰해보세요.',
        '그 색을 닮은 단어를 하나 정하고, 장소나 시간도 함께 적어봅니다. 정확한 이름을 찾지 못해도 괜찮습니다. 당신이 남긴 한 문장이 색의 가장 좋은 이름이 될 수 있습니다.',
      ],
    ],
    [
      'our-journey',
      '작은 기록이 아카이브가 되기까지',
      '아카이브 소개',
      '한 장면에서 시작해, 서로 다른 색의 세계로.',
      '#B6AEC0',
      [
        '시작은 창가에 오래 머무는 빛을 기억하고 싶은 마음이었습니다. 이름 없는 색에 짧은 문장을 붙이고, 비슷한 장면들을 나란히 두었습니다.',
        '기록이 쌓이자 색 사이의 공통점과 작은 차이가 보이기 시작했습니다. 이 아카이브는 완성된 목록이 아니라, 매일의 새로운 관찰을 기다리는 열린 기록입니다.',
      ],
    ],
    [
      'green-walk',
      '산책길에서 발견한 초록의 층',
      '자연의 색',
      '숲은 한 가지 초록으로 이루어져 있지 않습니다.',
      '#A8B3A0',
      [
        '햇빛을 받는 잎과 그 아래의 그늘을 번갈아 바라봅니다. 가까운 곳의 초록은 가볍고, 멀리 겹친 나무의 초록은 더 깊어 보입니다. 같은 이름 안에 서로 다른 풍경이 숨어 있습니다.',
        '오늘의 산책에서는 초록을 세 가지로 나누어 기록해보세요. 가장 밝은 곳, 가장 어두운 곳, 그 사이의 색. 작은 관찰만으로도 풍경이 훨씬 넓어집니다.',
      ],
    ],
    [
      'evening-light',
      '하루의 끝을 감싸는 저녁빛',
      '일상의 색',
      '노을의 색은 시간에 따라 천천히 달라집니다.',
      '#D9A38F',
      [
        '창밖에 보이는 노을을 한 번에 이름 붙이기는 어렵습니다. 분홍에서 주황으로, 옅은 빛에서 어두운 그림자로 이동하며 여러 색이 짧은 시간에 나타났다 사라집니다.',
        '저녁의 색을 기록할 때는 같은 자리에 잠시 머물러보세요. 몇 분 전과 지금의 차이를 바라보면 색뿐 아니라 시간도 함께 남길 수 있습니다.',
      ],
    ],
    [
      'blue-space',
      '파랑이 만들어주는 작은 여백',
      '컬러 에세이',
      '생각 사이에 하늘 한 조각을 놓아봅니다.',
      '#A0B6C5',
      [
        '바쁜 하루에는 시선이 가까운 곳에만 머무르기 쉽습니다. 화면에서 눈을 떼고 멀리 열린 하늘을 바라보는 잠깐의 시간이 생각의 간격을 바꾸어줍니다.',
        '파랑을 떠올릴 때 어떤 장면이 먼저 생각나나요? 바다의 깊이일 수도, 구름 사이의 가벼운 하늘일 수도 있습니다. 같은 이름으로 부르는 색도 각자의 기억에서는 다른 여백을 가집니다.',
      ],
    ],
    [
      'warm-white',
      '흰색에도 온도가 있다면',
      '컬러 에세이',
      '차가운 흰 종이와 따뜻한 크림색 사이.',
      '#DFD7C6',
      [
        '흰색을 나란히 놓아보면 작은 차이가 보입니다. 어떤 흰색에는 푸른 기운이 있고, 어떤 흰색에는 곡물처럼 부드러운 노랑이 남아 있습니다.',
        '다른 색을 돋보이게 만드는 바탕에도 취향이 담깁니다. 오늘 가장 편안하게 느껴지는 흰색을 찾아, 무엇과 함께 있었는지 기록해보세요.',
      ],
    ],
    [
      'objects-memory',
      '오래 쓴 물건에 남은 색',
      '일상의 색',
      '새것의 선명함보다 오래 기억되는 흔적.',
      '#B77E66',
      [
        '손이 자주 닿은 곳은 조금 밝아지고, 햇살이 머문 곳은 천천히 바래집니다. 오래 쓴 물건의 색은 처음의 색과 우리 사이에 쌓인 시간을 보여줍니다.',
        '가장 오래 곁에 둔 물건을 하나 골라보세요. 처음의 모습을 정확히 기억하지 못해도, 지금의 색에는 그 물건을 사용한 장면들이 담겨 있습니다.',
      ],
    ],
    [
      'two-colors',
      '두 색이 만나 만들어내는 균형',
      '컬러 스터디',
      '서로 다른 색을 같은 면적으로 바라봅니다.',
      '#B6AEC0',
      [
        '색 하나를 고르는 일과 두 색을 함께 두는 일은 다른 경험입니다. 이웃한 색이 바뀌면 익숙한 색도 더 밝거나 깊게 느껴질 수 있습니다.',
        '좋아하는 색과 평소 선택하지 않던 색을 나란히 놓아보세요. 어느 쪽이 먼저 보이는지, 면적을 바꾸면 어떤 느낌이 드는지 살펴보는 작은 실험입니다.',
      ],
    ],
    [
      'morning-table',
      '아침 식탁 위의 부드러운 팔레트',
      '일상의 색',
      '곡물과 차, 햇살이 만드는 작은 풍경.',
      '#E8CF99',
      [
        '아침 식탁에는 생각보다 많은 색이 있습니다. 차의 깊은 갈색, 빵의 따뜻한 노랑, 잔에 비친 밝은 흰색이 서로를 부드럽게 이어줍니다.',
        '오늘 식탁에서 가장 눈에 들어온 색 세 가지를 골라보세요. 거창한 장면이 없어도, 일상은 충분히 흥미로운 컬러 팔레트가 됩니다.',
      ],
    ],
    [
      'quiet-purple',
      '옅은 보라에 적어둔 생각',
      '컬러 에세이',
      '아직 이름 붙이지 못한 상상의 색.',
      '#B6AEC0',
      [
        '선명한 보라는 멀리서도 눈에 들어오지만, 회색을 더한 보라는 가까이에서 천천히 보입니다. 낮은 목소리로 말하는 색처럼 느껴지기도 합니다.',
        '말로 설명하기 어려운 생각을 색으로 적어보는 날을 만들어보세요. 한 문장이 아니어도 좋습니다. 작은 색 면 하나가 그날의 생각을 대신 기억해줄 수 있습니다.',
      ],
    ],
    [
      'shadow-notes',
      '그림자도 색으로 기록할 수 있을까',
      '자연의 색',
      '빛이 닿지 않는 곳을 천천히 바라봅니다.',
      '#859BA9',
      [
        '그림자는 늘 검정으로만 보이지 않습니다. 주변의 빛과 바탕에 따라 푸르거나 따뜻하게 느껴지는 순간이 있습니다. 밝은 곳과 어두운 곳을 함께 살펴보면 그 차이가 또렷해집니다.',
        '같은 장소의 그림자를 아침과 저녁에 비교해보세요. 모양과 길이뿐 아니라 그늘이 품은 색도 달라진다는 것을 발견할 수 있습니다.',
      ],
    ],
    [
      'color-diary',
      '하루를 한 가지 색으로 남기는 방법',
      '컬러 스터디',
      '오늘의 장면을 작은 컬러 일기로.',
      '#CFA6AA',
      [
        '하루의 마지막에 가장 기억나는 장면을 하나 떠올립니다. 그 장면에 실제로 있던 색을 골라도 좋고, 그때 느꼈던 마음에 가까운 색을 골라도 좋습니다.',
        '색 옆에 날짜와 짧은 문장 하나를 적어둡니다. 시간이 지나 여러 기록을 함께 바라보면, 색의 변화가 나만의 일기처럼 이어집니다.',
      ],
    ],
    [
      'faq',
      '자주 묻는 질문',
      '안내',
      '컬러 아카이브가 처음인 당신을 위해.',
      '#E9E7DC',
      [
        '컬러 사전은 어떻게 검색하나요? 색 이름, 동의어, 느낌을 나타내는 단어, HEX 코드로 찾을 수 있습니다. 한글 초성만 입력해도 관련 색을 찾아줍니다.',
        '나의 컬러 찾기는 어떤 테스트인가요? 두 개의 질문을 통해 지금의 취향을 색으로 표현하는 가벼운 경험입니다. 전문적인 성격 진단이 아니며 정답도 없습니다.',
        '결과를 공유할 수 있나요? 결과 화면의 공유하기 버튼을 누르면 기기의 공유 기능을 사용하거나 결과 링크를 복사할 수 있습니다.',
      ],
    ],
    [
      'use-guide',
      '아카이브를 즐기는 방법',
      '안내',
      '찾고, 읽고, 당신만의 장면으로 연결해보세요.',
      '#A8B3A0',
      [
        '처음이라면 컬러 사전에서 마음에 드는 색 하나를 골라보세요. 색의 상세 화면에서 HEX와 RGB 코드를 복사하고, 그 색에 담긴 이야기를 읽을 수 있습니다.',
        '컬러 갤러리에서는 카테고리를 골라 장면을 둘러볼 수 있습니다. 이미지를 누르면 크게 열리고, 좌우 방향키나 모바일 스와이프로 다음 장면을 볼 수 있습니다.',
        '색의 이야기에서 오늘 관심 있는 키워드를 검색해보세요. 마음에 남는 문장을 한 줄 적어두면, 아카이브의 기록이 당신의 기록으로 이어집니다.',
      ],
    ],
    [
      'color-guide',
      '이 아카이브의 컬러에 관하여',
      '안내',
      '창작 팔레트와 화면의 색을 이해하는 작은 안내.',
      '#DFD7C6',
      [
        '이 사이트에 수록된 컬러 이름과 설명은 색의 기록을 위해 구성한 창작 팔레트와 이야기입니다. 특정 표준 색 체계나 제조사의 공식 색상표를 뜻하지 않습니다.',
        'HEX와 RGB 값은 화면에서 색을 표현하기 위한 값입니다. 기기의 밝기와 디스플레이 설정에 따라 보이는 색이 다를 수 있습니다. 인쇄 결과를 확정할 때에는 별도의 실물 색상 확인이 필요합니다.',
      ],
    ],
    [
      'notice',
      '새로운 컬러 아카이브를 시작합니다',
      '안내',
      '일상의 장면을 함께 바라보는 공간.',
      '#D9A38F',
      [
        '색의 기록을 열었습니다. 컬러 사전, 나의 컬러 찾기, 컬러 갤러리와 색의 이야기를 통해 서로 다른 방식으로 색을 만나보세요.',
        '이곳의 기록은 색을 정확하게 분류하는 것만큼, 한 장면을 어떻게 기억하는지에도 관심을 둡니다. 오늘 마음에 남은 색 하나부터 천천히 시작해보세요.',
      ],
    ],
    [
      'sitemap',
      '아카이브 길잡이',
      '안내',
      '원하는 기록을 찾아가는 네 가지 길.',
      '#E8CF99',
      [
        '컬러 사전: 이름과 키워드로 색을 찾고, 코드와 설명을 확인하는 공간입니다. 나의 컬러 찾기: 두 번의 선택으로 지금의 취향을 탐색하는 공간입니다.',
        '컬러 갤러리: 자연과 일상, 컬러 스터디에서 발견한 장면을 둘러보는 공간입니다. 색의 이야기: 색을 관찰하고 기록하는 방법을 읽는 공간입니다.',
      ],
    ],
  ] as const
  for (let i = 0; i < pages.length; i++) {
    const [slug, title, category, subtitle, backgroundColor, body] = pages[i]
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    if (!existing.docs.length) {
      const layoutType: Page['layoutType'] =
        slug === 'our-journey'
          ? 'layout-timeline'
          : category === '아카이브 소개'
            ? 'layout-visual-showcase'
            : category === '안내'
              ? 'layout-hero-grid'
              : 'layout-split-article'
      const pageType = ['안내', '아카이브 소개'].includes(category)
        ? 'page'
        : 'post'
      let postCategory: number | null = null
      if (pageType === 'post') {
        const existingCategory = await payload.find({
          collection: 'post-categories',
          where: { title: { equals: category } },
          limit: 1,
        })
        postCategory = (
          existingCategory.docs[0] ||
          (await payload.create({
            collection: 'post-categories',
            data: { title: category, slug: `category-${i}` },
          }))
        ).id
      }
      await payload.create({
        collection: 'pages',
        data: {
          slug,
          title,
          category,
          pageType,
          postCategory,
          layoutType,
          blocks: [
            { blockType: 'hero', headline: title, subtitle, backgroundColor },
            { blockType: 'richText', content: richText([...body]) },
          ],
          tags: [{ tag: category }],
          seo: { metaTitle: title, metaDescription: subtitle },
          _status: 'published',
        },
      })
    }
  }
  console.log(
    'Demo ready: 12 colors, 4 quiz branches, 6 gallery artworks, 19 content pages. Existing content was preserved.',
  )
} finally {
  await payload.destroy()
}
