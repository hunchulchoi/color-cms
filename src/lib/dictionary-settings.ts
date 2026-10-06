import { findSystemPage } from '@/lib/content'
import { dictionaryUI } from './dictionary-ui'
import type { VisualData } from './visual/types'

export async function findDictionaryUI() {
  const screen = await findSystemPage('dictionary')
  const data = screen?.visualContent as VisualData | undefined
  const search = data?.content.find((item) => item.type === 'ColorSearch')
  return dictionaryUI(
    search?.type === 'ColorSearch' ? search.props.dictionaryUI : undefined,
  )
}
