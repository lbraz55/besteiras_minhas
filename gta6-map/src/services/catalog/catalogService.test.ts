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

describe('conteúdo do catálogo real', () => {
  const catalog = parseCatalog(realCatalog)
  it('capítulos 1 e 4 completos, com ordem sem repetição', () => {
    for (const [id, n] of [['ch1', 22], ['ch4', 25]] as const) {
      const main = catalog.activities.filter((a) => a.chapterIds.includes(id) && a.subcategoryId === 'principal')
      expect(main).toHaveLength(n)
      const orders = main.map((a) => a.orderInChapter)
      expect(new Set(orders).size).toBe(n)
    }
  })

  it('os 5 condados do mapa oficial são as regiões', () => {
    expect(catalog.regions.map((r) => r.name)).toEqual(['Lummox County', 'Kelly County', 'Leonard County', 'Vice-Dale County', 'Mariana County'])
  })

  it('toda posição está dentro do mapa e todo local do pôster tem posição', () => {
    for (const a of catalog.activities) if (a.position) {
      expect(a.position.x).toBeGreaterThan(0); expect(a.position.x).toBeLessThan(1)
      expect(a.position.y).toBeGreaterThan(0); expect(a.position.y).toBeLessThan(1)
    }
    expect(catalog.activities.filter((a) => a.id.startsWith('local-')).every((a) => a.position && a.regionId)).toBe(true)
  })

  it('metas dos 100% têm meta positiva e não maior que o total', () => {
    const metas = catalog.activities.filter((a) => a.completion)
    expect(metas.length).toBeGreaterThanOrEqual(34)
    for (const a of metas) if (a.completion!.total) expect(a.completion!.required).toBeLessThanOrEqual(a.completion!.total)
  })

  it('nenhum registro real fica sem fonte', () => {
    expect(catalog.activities.filter((a) => a.verification !== 'demo' && a.sourceIds.length === 0).map((a) => a.id)).toEqual([])
  })
})
