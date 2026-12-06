import { beforeEach, describe, expect, it } from 'vitest'
import { freshDb, smallCatalog } from '../../test/fixtures'
import { installCatalog } from '../catalog/catalogService'
import type { GtaMapDatabase } from '../database/db'
import { setActivityNote, setActivityStatus, toggleFavorite } from './activityProgressService'

let db: GtaMapDatabase
beforeEach(async () => {
  db = freshDb()
  await installCatalog(db, smallCatalog())
})

describe('progresso das atividades', () => {
  it('salva status e data de conclusão; reabrir remove a data', async () => {
    await setActivityStatus(db, 'm1', 'concluida')
    expect((await db.progress.get('m1'))?.completedAt).toBeTruthy()
    await setActivityStatus(db, 'm1', 'em_andamento')
    const p = await db.progress.get('m1')
    expect(p?.status).toBe('em_andamento')
    expect(p?.completedAt).toBeUndefined()
  })

  it('favorito alterna e mantém o status', async () => {
    await setActivityStatus(db, 'm1', 'concluida')
    await toggleFavorite(db, 'm1')
    expect(await db.progress.get('m1')).toMatchObject({ favorite: true, status: 'concluida' })
    await toggleFavorite(db, 'm1')
    expect((await db.progress.get('m1'))?.favorite).toBe(false)
  })

  it('anotação é salva pelo ID da atividade', async () => {
    await setActivityNote(db, 'livre', 'perto do farol')
    expect((await db.progress.get('livre'))?.note).toBe('perto do farol')
  })

  it('recusa atividade inexistente', async () => {
    await expect(setActivityStatus(db, 'nao-existe', 'concluida')).rejects.toThrow('Atividade inexistente')
  })
})

describe('contador das metas dos 100%', () => {
  it('ajusta o status pelo número', async () => {
    const { setActivityCount, statusForCount } = await import('./activityProgressService')
    expect(statusForCount(0, 50)).toBe('pendente')
    expect(statusForCount(10, 50)).toBe('em_andamento')
    expect(statusForCount(50, 50)).toBe('concluida')
    const { activity } = await import('../../test/fixtures')
    await installCatalog(db, smallCatalog({ catalogVersion: 'v-meta', activities: [activity({ id: 'meta', completion: { required: 3, unit: 'itens' } })] }))
    await setActivityCount(db, 'meta', 2)
    expect(await db.progress.get('meta')).toMatchObject({ count: 2, status: 'em_andamento' })
    await setActivityCount(db, 'meta', 3)
    expect(await db.progress.get('meta')).toMatchObject({ count: 3, status: 'concluida' })
    await setActivityCount(db, 'meta', -5)
    expect(await db.progress.get('meta')).toMatchObject({ count: 0, status: 'pendente' })
  })

  it('recusa contador em atividade sem meta', async () => {
    const { setActivityCount } = await import('./activityProgressService')
    await expect(setActivityCount(db, 'm1', 2)).rejects.toThrow('meta numérica')
  })
})
