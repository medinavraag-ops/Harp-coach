import { describe, expect, it } from 'vitest'
import { createEmptyData, normalizeBackup, parseBackup, serializeBackup } from '../lib/backup'

const now = '2026-01-02T03:04:05.000Z'

describe('sauvegardes compatibles V1', () => {
  it('importe un bundle V1 complet sans perdre les créations', () => {
    const legacy = {
      progress: { p1e1: { status: 2, note: 'Plus détendu' }, s1: { status: 4 } },
      customSongs: [{ id: 'custom-1', title: 'Mon morceau', tabs: [] }],
      customLicks: [{ id: 'lick-1', title: 'Mon lick', tabs: [] }],
      customRiffs: [{ id: 'riff-1', title: 'Mon riff', tabs: [] }],
      songOverrides: { s1: { title: 'Titre modifié' } }
    }
    const data = normalizeBackup(legacy, now)
    expect(data.version).toBe(2)
    expect(data.updatedAt).toBe(now)
    expect(data.progress.p1e1).toEqual({ status: 2, note: 'Plus détendu' })
    expect(data.customSongs).toHaveLength(1)
    expect(data.customLicks).toHaveLength(1)
    expect(data.customRiffs).toHaveLength(1)
    expect(data.songOverrides.s1.title).toBe('Titre modifié')
  })

  it('accepte l’ancien format où l’objet racine est la progression', () => {
    const data = normalizeBackup({ p1e1: { status: 3 } }, now)
    expect(data.progress.p1e1.status).toBe(3)
    expect(data.customSongs).toEqual([])
  })

  it('produit un JSON relisible par la V1 et par la V2', () => {
    const data = normalizeBackup({ progress: { p1e1: { status: 1 } } }, now)
    const serialized = serializeBackup(data)
    const raw = JSON.parse(serialized)
    expect(raw).toHaveProperty('progress')
    expect(raw).toHaveProperty('customSongs')
    expect(raw).toHaveProperty('customLicks')
    expect(raw).toHaveProperty('customRiffs')
    expect(raw).toHaveProperty('songOverrides')
    expect(parseBackup(serialized)).toEqual(data)
  })

  it('borne les statuts et refuse les fichiers invalides', () => {
    const data = normalizeBackup({ progress: { a: { status: 99 }, b: { status: -2 } } }, now)
    expect(data.progress.a.status).toBe(4)
    expect(data.progress.b.status).toBe(0)
    expect(() => parseBackup('{invalide')).toThrow('JSON valide')
    expect(() => normalizeBackup(null)).toThrow('objet JSON')
  })

  it('crée un état vide autonome', () => {
    const first = createEmptyData(now)
    const second = createEmptyData(now)
    expect(first).toEqual(second)
    expect(first).not.toBe(second)
    expect(first.progress).not.toBe(second.progress)
  })
})
