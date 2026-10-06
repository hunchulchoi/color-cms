import test from 'node:test'
import assert from 'node:assert/strict'
import { loadTS } from './load-ts.mjs'
const { listingScreenData, upgradeListingDraft } = await loadTS(
  'src/lib/visual/listing-data.ts',
)
const { SCREEN_HEADINGS } = await loadTS('src/lib/screen-heading.ts')
const { FEATURE_DEFAULTS } = await loadTS('src/lib/visual/features.ts')
const hero = {
  image: null,
  eyebrow: 'OLD',
  align: 'left',
  textColor: '#292D28',
}
for (const key of ['gallery', 'stories'])
  test(`${key} initial draft upgrades while edited, published and SEO data stay intact`, () => {
    const type = key === 'gallery' ? 'GalleryFeed' : 'PostFeed'
    const data = {
      root: { props: { metaTitle: '보존 SEO' } },
      content: [
        {
          type: 'Hero',
          props: {
            ...hero,
            id: `${key}-heading`,
            headline: SCREEN_HEADINGS[key].headline,
            subtitle: SCREEN_HEADINGS[key].subtitle.replace('\n', ' '),
            backgroundColor: '#F7F6F2',
            padding: 0,
            headlineSize: 48,
          },
        },
        { type, props: { ...FEATURE_DEFAULTS, id: `${key}-feature` } },
      ],
    }
    const page = { _status: 'draft', systemKey: key, visualContent: data }
    const upgraded = upgradeListingDraft(page, key, hero)
    assert.equal(upgraded.root.props.metaTitle, '보존 SEO')
    assert.equal(upgraded.content[0].type, 'ScreenHeading')
    assert(upgraded.content[1].props.listingUI)
    assert.equal(
      upgradeListingDraft({ ...page, _status: 'published' }, key, hero),
      null,
    )
    const edited = structuredClone(page)
    edited.visualContent.content[0].props.headline = '직접 작성'
    assert.equal(upgradeListingDraft(edited, key, hero), null)
    assert.equal(
      upgradeListingDraft(
        { ...page, visualContent: listingScreenData(key, data.root) },
        key,
        hero,
      ),
      null,
    )
  })
