import { describe, expect, it } from 'vitest'
import { smallCatalog } from '../../test/fixtures'
import { EMPTY_CAMPAIGN } from './campaignService'
import { isActivitySpoiler, unlockedChapterOrder } from './spoilers'

const { chapters, activities } = smallCatalog()
const byId = (id: string) => activities.find((a) => a.id === id)!

describe('proteção contra spoilers', () => {
  it('sem campanha, só o capítulo 1 está liberado', () => {
    expect(unlockedChapterOrder(chapters, EMPTY_CAMPAIGN)).toBe(1)
  })

  it('o maior entre o atual e os concluídos é o liberado', () => {
    expect(unlockedChapterOrder(chapters, { ...EMPTY_CAMPAIGN, currentChapterId: 'ch2', completedChapterIds: ['ch3'] })).toBe(3)
  })

  it('esconde atividade de capítulo futuro só com a proteção ligada', () => {
    expect(isActivitySpoiler(byId('m2'), chapters, 1, true)).toBe(true)
    expect(isActivitySpoiler(byId('m2'), chapters, 1, false)).toBe(false)
    expect(isActivitySpoiler(byId('m2'), chapters, 2, true)).toBe(false)
  })

  it('nunca esconde atividade independente da campanha', () => {
    expect(isActivitySpoiler(byId('livre'), chapters, 1, true)).toBe(false)
  })
})
