import { beforeEach, describe, expect, it } from 'vitest'
import { freshDb, smallCatalog } from '../../test/fixtures'
import { installCatalog } from '../catalog/catalogService'
import type { GtaMapDatabase } from '../database/db'
import { setUserPosition } from '../map/markersService'
import { applyEdit, discardCatalogEdit, exportCatalog, saveCatalogEdit } from './catalogEditor'

let db: GtaMapDatabase
beforeEach(async () => {
  db = freshDb()
  await installCatalog(db, smallCatalog())
})

describe('editor do catálogo', () => {
  it('aplica a correção sobre a atividade', async () => {
    await saveCatalogEdit(db, 'm1', { stealthTip: 'Entre pelo telhado.', verification: 'confirmada' })
    const edit = await db.catalogEdits.get('m1')
    const a = applyEdit((await db.activities.get('m1'))!, edit)
    expect(a).toMatchObject({ stealthTip: 'Entre pelo telhado.', verification: 'confirmada', name: 'Missão Um' })
  })

  it('recusa nome vazio e atividade inexistente', async () => {
    await expect(saveCatalogEdit(db, 'm1', { name: '  ' })).rejects.toThrow('vazio')
    await expect(saveCatalogEdit(db, 'nada', {})).rejects.toThrow('inexistente')
  })

  it('exporta catálogo válido com correções e posições marcadas', async () => {
    await saveCatalogEdit(db, 'm1', { tips: ['dica'] })
    await setUserPosition(db, 'm2', { x: 0.4, y: 0.5 })
    const c = await exportCatalog(db)
    expect(c.catalogVersion).toMatch(/-editor$/)
    expect(c.activities.find((a) => a.id === 'm1')?.tips).toEqual(['dica'])
    expect(c.activities.find((a) => a.id === 'm2')?.position).toEqual({ x: 0.4, y: 0.5, accuracy: 'aproximada' })
    expect(c.activities).toHaveLength(4)
  })

  it('descartar volta ao original', async () => {
    await saveCatalogEdit(db, 'm1', { name: 'Outro' })
    await discardCatalogEdit(db, 'm1')
    expect(await db.catalogEdits.count()).toBe(0)
  })

  it('correções sobrevivem à atualização do catálogo', async () => {
    await saveCatalogEdit(db, 'm1', { name: 'Outro' })
    await installCatalog(db, smallCatalog({ catalogVersion: 'v2' }))
    expect(await db.catalogEdits.count()).toBe(1)
  })
})
