import { beforeEach, describe, expect, it } from 'vitest'
import { freshDb, smallCatalog } from '../../test/fixtures'
import { installCatalog } from '../catalog/catalogService'
import type { GtaMapDatabase } from '../database/db'
import { addCustomMarker, setUserPosition } from '../map/markersService'
import { setActivityNote, setActivityStatus, toggleFavorite } from '../progress/activityProgressService'
import { setChapterCompleted, setCurrentChapter } from '../progress/campaignService'
import { updateSettings } from '../settings/settingsService'
import { BackupError, backupFileName, exportBackup, parseBackup, restoreBackup, summarizeBackup } from './backupService'

let db: GtaMapDatabase
beforeEach(async () => {
  db = freshDb()
  await installCatalog(db, smallCatalog())
})

async function fillData(target: GtaMapDatabase) {
  await setActivityStatus(target, 'm1', 'concluida')
  await setActivityStatus(target, 'm2', 'em_andamento')
  await toggleFavorite(target, 'livre')
  await setActivityNote(target, 'm1', 'feita no stealth')
  await setCurrentChapter(target, 'ch2')
  await setChapterCompleted(target, 'ch1', true)
  await updateSettings(target, { showDemo: true })
  await addCustomMarker(target, { name: 'Garagem', x: 0.3, y: 0.4 })
  await setUserPosition(target, 'm1', { x: 0.5, y: 0.6 })
}

describe('exportar e importar', () => {
  it('ida e volta: exportar, apagar tudo, importar = mesmos dados', async () => {
    await fillData(db)
    const text = JSON.stringify(await exportBackup(db, '0.8.0'))

    const other = freshDb()
    await installCatalog(other, smallCatalog())
    await restoreBackup(other, parseBackup(text))

    expect(await other.progress.get('m1')).toMatchObject({ status: 'concluida', note: 'feita no stealth' })
    expect(await other.progress.get('livre')).toMatchObject({ favorite: true })
    expect(await other.campaign.get('campaign')).toMatchObject({ currentChapterId: 'ch2', completedChapterIds: ['ch1'] })
    expect(await other.settings.get('settings')).toMatchObject({ showDemo: true })
    expect(await other.customMarkers.count()).toBe(1)
    expect(await other.userPositions.get('m1')).toMatchObject({ x: 0.5, y: 0.6 })
    expect(await other.history.count()).toBe(await db.history.count())
  })

  it('importar substitui (não mistura) os dados atuais', async () => {
    const backup = await exportBackup(db, '0.8.0') // vazio
    await fillData(db)
    await restoreBackup(db, backup)
    expect(await db.progress.count()).toBe(0)
    expect(await db.customMarkers.count()).toBe(0)
  })

  it('o catálogo não muda ao importar', async () => {
    await fillData(db)
    const backup = await exportBackup(db, '0.8.0')
    await restoreBackup(db, backup)
    expect(await db.activities.count()).toBe(4)
  })

  it('resumo conta tudo e aponta atividades desconhecidas', async () => {
    await fillData(db)
    const backup = await exportBackup(db, '0.8.0')
    backup.data.progress.push({ activityId: 'apagada', status: 'concluida', favorite: false, note: '', updatedAt: '2026-12-01' })
    const s = await summarizeBackup(db, backup)
    expect(s).toMatchObject({ completed: 2, inProgress: 1, favorites: 1, notes: 1, customMarkers: 1, userPositions: 1 })
    expect(s.unknownActivityIds).toEqual(['apagada'])
  })

  it('nome do arquivo tem a data', () => {
    expect(backupFileName(new Date('2026-12-05T12:00:00Z'))).toBe('gta6-map-backup-2026-12-05.json')
  })
})

describe('validação do arquivo importado', () => {
  it('recusa texto que não é JSON', () => {
    expect(() => parseBackup('isto não é json')).toThrow(BackupError)
  })

  it('recusa JSON de outro app', () => {
    expect(() => parseBackup('{"foo": 1}')).toThrow('não é um backup')
  })

  it('recusa backup de versão mais nova', () => {
    expect(() => parseBackup('{"format":"gta6-map-backup","formatVersion":99}')).toThrow('versão mais nova')
  })

  it('recusa dados inválidos e diz onde', async () => {
    const backup = await exportBackup(db, '0.8.0')
    const bad = { ...backup, data: { ...backup.data, progress: [{ activityId: 'm1', status: 'feito' }] } }
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(/data\.progress\.0/)
  })

  it('se a gravação falhar no meio, nada muda (transação)', async () => {
    await fillData(db)
    const backup = await exportBackup(db, '0.8.0')
    const before = { progress: await db.progress.count(), markers: await db.customMarkers.count() }
    // Registro sem chave primária: o banco recusa na última etapa da gravação.
    const broken = { ...backup, data: { ...backup.data, progress: [], userPositions: [{} as never] } }
    await expect(restoreBackup(db, broken)).rejects.toThrow()
    expect(await db.progress.count()).toBe(before.progress)
    expect(await db.customMarkers.count()).toBe(before.markers)
  })
})
