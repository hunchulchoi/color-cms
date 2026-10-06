import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTS } from './load-ts.mjs'
const { upgradeDictionaryDraft } = await loadTS(
  'src/lib/visual/dictionary-data.ts',
)
const { FEATURE_DEFAULTS } = await loadTS('src/lib/visual/features.ts')
const hero = {
  headline: '새 헤드라인',
  subtitle: '',
  eyebrow: '',
  image: null,
  align: 'left',
  backgroundColor: '#E8E7DE',
  textColor: '#292D28',
  padding: 48,
  headlineSize: 48,
}
function initial() {
  return {
    _status: 'draft',
    visualContent: {
      root: { props: { metaTitle: '보존할 SEO' } },
      content: [
        {
          type: 'Hero',
          props: {
            ...hero,
            id: 'dictionary-heading',
            headline: '색을 찾는 새로운 방법.',
            subtitle:
              '이름으로, 감각으로, 마음에 떠오른 한 단어로. 당신이 찾는 색의 이야기를 만나보세요.',
            backgroundColor: '#F7F6F2',
            padding: 0,
            headlineSize: 48,
          },
        },
        {
          type: 'ColorSearch',
          props: { ...FEATURE_DEFAULTS, id: 'dictionary-feature' },
        },
      ],
    },
  }
}
test('only untouched initial dictionary draft upgrades and preserves settings', () => {
  const data = upgradeDictionaryDraft(initial(), hero)
  assert.deepEqual(
    data.content.map((item) => item.type),
    ['ScreenHeading', 'ColorSearch'],
  )
  assert.equal(data.root.props.metaTitle, '보존할 SEO')
  assert.equal(data.content[0].props.eyebrow, 'THE COLOR DICTIONARY')
  assert.equal(
    data.content[1].props.dictionaryUI.placeholder,
    '색 이름, 느낌, 초성으로 검색해보세요',
  )
  assert.equal(
    upgradeDictionaryDraft({ ...initial(), visualContent: data }, hero),
    null,
  )
})
test('published or edited dictionary content is never overwritten', () => {
  assert.equal(
    upgradeDictionaryDraft({ ...initial(), _status: 'published' }, hero),
    null,
  )
  const edited = initial()
  edited.visualContent.content[0].props.headline = '직접 수정한 제목'
  assert.equal(upgradeDictionaryDraft(edited, hero), null)
  const search = initial()
  search.visualContent.content[1].props.query = '하늘'
  assert.equal(upgradeDictionaryDraft(search, hero), null)
})
