import { beforeEach, describe, expect, it } from 'vitest'
import { activity, freshDb, smallCatalog } from '../../test/fixtures'
import { installCatalog } from '../catalog/catalogService'
import { GtaMapDatabase } from '../database/db'
import { addCustomMarker, deleteCustomMarker, effectivePosition, setUserPosition, updateCustomMarker } from './markersService'
import { CATEGORY_STYLES, markerSvg, styleForCategory } from './categoryStyle'
import Dexie from 'dexie'

let db: GtaMapDatabase
beforeEach(async () => {
  db = freshDb()
  await installCatalog(db, smallCatalog())
})

describe('pontos personalizados', () => {
  it('cria, edita e apaga', async () => {
    const marker = await addCustomMarker(db, { name: '  Esconderijo ', x: 0.5, y: 0.5 })
    expect(marker.name).toBe('Esconderijo')
    await updateCustomMarker(db, marker.id, { note: 'voltar à noite' })
    expect((await db.customMarkers.get(marker.id))?.note).toBe('voltar à noite')
    await deleteCustomMarker(db, marker.id)
    expect(await db.customMarkers.count()).toBe(0)
  })

  it('recusa nome vazio e coordenada fora do mapa', async () => {
    await expect(addCustomMarker(db, { name: ' ', x: 0.5, y: 0.5 })).rejects.toThrow('nome')
    await expect(addCustomMarker(db, { name: 'X', x: 1.5, y: 0.5 })).rejects.toThrow('fora do mapa')
  })

  it('pontos personalizados sobrevivem à atualização do catálogo', async () => {
    await addCustomMarker(db, { name: 'Meu ponto', x: 0.2, y: 0.2 })
    await installCatalog(db, smallCatalog({ catalogVersion: 'v2' }))
    expect(await db.customMarkers.count()).toBe(1)
  })
})

describe('posição de atividade', () => {
  it('a posição marcada por você vale mais que a do catálogo e é aproximada', async () => {
    const a = activity({ id: 'm1', position: { x: 0.1, y: 0.1, accuracy: 'exata' } })
    expect(effectivePosition(a, new Map())).toMatchObject({ x: 0.1, origin: 'catalogo', accuracy: 'exata' })
    await setUserPosition(db, 'm1', { x: 0.4, y: 0.6 })
    const mine = new Map((await db.userPositions.toArray()).map((p) => [p.activityId, p]))
    expect(effectivePosition(a, mine)).toMatchObject({ x: 0.4, y: 0.6, origin: 'usuario', accuracy: 'aproximada' })
  })

  it('sem posição em lugar nenhum = não aparece no mapa', () => {
    expect(effectivePosition(activity({ id: 'x' }), new Map())).toBeUndefined()
  })

  it('recusa atividade inexistente', async () => {
    await expect(setUserPosition(db, 'nada', { x: 0.5, y: 0.5 })).rejects.toThrow('inexistente')
  })
})

describe('migração do banco (versão 1 → atual)', () => {
  it('abrir um banco antigo na versão nova mantém o progresso', async () => {
    const name = `migracao-${Date.now()}`
    const v1 = new Dexie(name)
    v1.version(1).stores({ progress: 'activityId, status, favorite', settings: 'id' })
    await v1.open()
    await v1.table('progress').put({ activityId: 'm1', status: 'concluida', favorite: false, note: '', updatedAt: '' })
    v1.close()

    const v2 = new GtaMapDatabase(name)
    expect((await v2.progress.get('m1'))?.status).toBe('concluida')
    expect(await v2.customMarkers.count()).toBe(0)
    expect(v2.verno).toBe(3)
    expect(await v2.catalogEdits.count()).toBe(0)
  })
})

describe('estilos dos marcadores', () => {
  it('cada categoria padrão tem forma diferente', () => {
    const shapes = Object.values(CATEGORY_STYLES).map((s) => s.shape)
    expect(new Set(shapes).size).toBe(shapes.length)
  })

  it('categoria nova recebe estilo neutro com a inicial', () => {
    expect(styleForCategory('corridas', 'Corridas')).toMatchObject({ glyph: 'C', shape: 'circle' })
  })

  it('marcador concluído tem o selo de check; aproximado tem borda tracejada', () => {
    const svg = markerSvg(CATEGORY_STYLES.missoes, { done: true, approximate: true })
    expect(svg).toContain('#4cc38a')
    expect(svg).toContain('stroke-dasharray')
  })
})
