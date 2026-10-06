import { findSystemPage } from '@/lib/content'
import { dictionaryUI } from './dictionary-ui'
import type { VisualData } from './visual/types'
import { findFeatureSettings } from './visual/features'

export async function findDictionaryUI() {
  const screen = await findSystemPage('dictionary')
  const data = screen?.visualContent as VisualData | undefined
  return dictionaryUI(findFeatureSettings(data, 'ColorSearch')?.dictionaryUI)
}
