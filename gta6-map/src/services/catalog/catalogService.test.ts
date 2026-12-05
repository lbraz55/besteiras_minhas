import { describe, expect, it } from 'vitest'
import realCatalog from '../../data/catalog/catalog.json'
import { activity, freshDb, smallCatalog } from '../../test/fixtures'
import { setActivityStatus } from '../progress/activityProgressService'
import { CatalogValidationError, installCatalog, parseCatalog } from './catalogService'

describe('validação do catálogo', () => {
  it('o catálogo real do app é válido', () => {
    expect(() => parseCatalog(realCatalog)).not.toThrow()
  })

  it('o catálogo real tem 5 capítulos, em ordem de 1 a 5', () => {
    const catalog = parseCatalog(realCatalog)
    expect(catalog.chapters.map((c) => c.order).sort()).toEqual([1, 2, 3, 4, 5])
  })

  it('nenhum capítulo do catálogo real tem mais missões principais cadastradas que o esperado', () => {
    const catalog = parseCatalog(realCatalog)
    for (const chapter of catalog.chapters) {
      const main = catalog.activities.filter((a) => a.chapterIds.includes(chapter.id) && a.subcategoryId === 'principal')
      expect(main.length).toBeLessThanOrEqual(chapter.expectedMainMissions ?? Infinity)
    }
  })

  it('dados de demonstração ficam marcados como "demo"', () => {
    const catalog = parseCatalog(realCatalog)
    const demos = catalog.activities.filter((a) => a.id.startsWith('demo-'))
    expect(demos.length).toBeGreaterThan(0)
    expect(demos.every((a) => a.verification === 'demo')).toBe(true)
  })

  it('recusa JSON com formato errado', () => {
    expect(() => parseCatalog({ schemaVersion: 1 })).toThrow(CatalogValidationError)
  })

  it('recusa referência a capítulo inexistente', () => {
    const bad = smallCatalog({ activities: [activity({ id: 'x', chapterIds: ['ch9'] })] })
    expect(() => parseCatalog(bad)).toThrow(/capítulo inexistente "ch9"/)
  })

  it('recusa IDs repetidos', () => {
    const bad = smallCatalog({ activities: [activity({ id: 'x' }), activity({ id: 'x' })] })
    expect(() => parseCatalog(bad)).toThrow(/ID repetido/)
  })

  it('recusa subcategoria que não pertence à categoria', () => {
    const bad = smallCatalog({ activities: [activity({ id: 'x', subcategoryId: 'inventada' })] })
    expect(() => parseCatalog(bad)).toThrow(/subcategoria/)
  })
})

describe('instalação e atualização do catálogo', () => {
  it('instala uma vez e ignora a mesma versão', async () => {
    const db = freshDb()
    expect((await installCatalog(db, smallCatalog())).installed).toBe(true)
    expect((await installCatalog(db, smallCatalog())).installed).toBe(false)
    expect(await db.activities.count()).toBe(4)
  })

  it('atualizar o catálogo NÃO apaga o progresso', async () => {
    const db = freshDb()
    await installCatalog(db, smallCatalog())
    await setActivityStatus(db, 'm1', 'concluida')
    await installCatalog(db, smallCatalog({ catalogVersion: 'v2' }))
    expect((await db.progress.get('m1'))?.status).toBe('concluida')
  })

  it('progresso de atividade removida é mantido e apontado como órfão', async () => {
    const db = freshDb()
    await installCatalog(db, smallCatalog())
    await setActivityStatus(db, 'm2', 'concluida')
    const base = smallCatalog()
    const result = await installCatalog(db, { ...base, catalogVersion: 'v2', activities: base.activities.filter((a) => a.id !== 'm2') })
    expect(result.orphanProgressIds).toEqual(['m2'])
    expect(await db.progress.get('m2')).toBeDefined()
  })

  it('catálogo inválido não altera nada no banco', async () => {
    const db = freshDb()
    await installCatalog(db, smallCatalog())
    await expect(installCatalog(db, { ...smallCatalog(), catalogVersion: 'v2', activities: [activity({ id: 'x', categoryId: 'nao-existe' })] })).rejects.toThrow()
    expect(await db.activities.count()).toBe(4)
    expect((await db.meta.get('catalogVersion'))?.value).toBe('v1')
  })
})
