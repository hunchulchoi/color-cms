import {
  hydrateHomeSettings,
  resolveHomeCollection,
} from '@/lib/visual/resolve-home'
import type {
  HomeComponents,
  HomeType,
  HomeCollectionSettings,
  HomeHeroSettings,
  HomeStripSettings,
  HomePromotionSettings,
} from '@/lib/visual/home'
import {
  HomeHero,
  HomeStrip,
  HomeCollection,
  HomePromotion,
} from './HomeSections'
export async function HomeServer({
  type,
  settings,
}: {
  type: HomeType
  settings: HomeComponents[HomeType]
}) {
  if (settings.visible === 'hide') return null
  const s = await hydrateHomeSettings(type, settings)
  if (type === 'HomeHero') return <HomeHero settings={s as HomeHeroSettings} />
  if (type === 'HomeStrip')
    return <HomeStrip settings={s as HomeStripSettings} />
  if (type === 'HomePromotion')
    return <HomePromotion settings={s as HomePromotionSettings} />
  return (
    <HomeCollection
      settings={s as HomeCollectionSettings}
      data={await resolveHomeCollection(s as HomeCollectionSettings)}
    />
  )
}
