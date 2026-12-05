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
