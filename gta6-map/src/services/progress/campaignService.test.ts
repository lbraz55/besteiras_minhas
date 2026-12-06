import { beforeEach, describe, expect, it } from 'vitest'
import { freshDb, smallCatalog } from '../../test/fixtures'
import { installCatalog } from '../catalog/catalogService'
import type { GtaMapDatabase } from '../database/db'
import { getCampaign, setChapterCompleted, setCurrentChapter } from './campaignService'

let db: GtaMapDatabase
beforeEach(async () => {
  db = freshDb()
  await installCatalog(db, smallCatalog())
})

describe('campanha', () => {
  it('começa sem capítulo atual e sem concluídos', async () => {
    expect(await getCampaign(db)).toMatchObject({ currentChapterId: null, completedChapterIds: [] })
  })

  it('escolher o capítulo 4 NÃO conclui os capítulos 1 a 3', async () => {
    await setCurrentChapter(db, 'ch4')
    const campaign = await getCampaign(db)
    expect(campaign.currentChapterId).toBe('ch4')
    expect(campaign.completedChapterIds).toEqual([])
  })

  it('concluir e reabrir afeta só o capítulo indicado', async () => {
    await setChapterCompleted(db, 'ch1', true)
    await setChapterCompleted(db, 'ch2', true)
    await setChapterCompleted(db, 'ch1', false)
    expect((await getCampaign(db)).completedChapterIds).toEqual(['ch2'])
  })

  it('concluir duas vezes não duplica', async () => {
    await setChapterCompleted(db, 'ch1', true)
    await setChapterCompleted(db, 'ch1', true)
    expect((await getCampaign(db)).completedChapterIds).toEqual(['ch1'])
  })

  it('recusa capítulo inexistente', async () => {
    await expect(setCurrentChapter(db, 'ch9')).rejects.toThrow('Capítulo inexistente')
  })

  it('registra as mudanças no histórico', async () => {
    await setCurrentChapter(db, 'ch2')
    await setChapterCompleted(db, 'ch1', true)
    const types = (await db.history.toArray()).map((h) => h.type)
    expect(types).toContain('capitulo_atual')
    expect(types).toContain('capitulo_concluido')
  })

  it('os dados continuam lá ao reabrir o banco (persistência)', async () => {
    await setCurrentChapter(db, 'ch3')
    const name = db.name
    db.close()
    const { GtaMapDatabase } = await import('../database/db')
    const reopened = new GtaMapDatabase(name)
    expect((await getCampaign(reopened)).currentChapterId).toBe('ch3')
  })
})
