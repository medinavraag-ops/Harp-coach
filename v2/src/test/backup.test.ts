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
    expect(data.jamLinks).toEqual([])
  })

  it('accepte l’ancien format où l’objet racine est la progression', () => {
    const data = normalizeBackup({ p1e1: { status: 3 } }, now)
    expect(data.progress.p1e1.status).toBe(3)
    expect(data.customSongs).toEqual([])
    expect(data.jamLinks).toEqual([])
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
    expect(raw).toHaveProperty('jamLinks')
    expect(parseBackup(serialized)).toEqual(data)
  })

  it('sauvegarde les liens de jam et rejette les URL invalides ou dupliquées', () => {
    const data = normalizeBackup({
      jamLinks: [
        { id: 'jam-1', title: ' Mon jam ', url: 'https://youtu.be/abc123', key: 'Sol', bpm: 500 },
        { id: 'jam-2', title: 'Lien invalide', url: 'https://vimeo.com/123' },
        { id: 'jam-1', title: 'Doublon', url: 'https://youtu.be/other' }
      ]
    }, now)
    expect(data.jamLinks).toEqual([{ id: 'jam-1', title: 'Mon jam', url: 'https://youtu.be/abc123', key: 'Sol', bpm: 240 }])
    expect(parseBackup(serializeBackup(data)).jamLinks).toEqual(data.jamLinks)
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
    expect(first.jamLinks).not.toBe(second.jamLinks)
    expect(first.settings.wakeLock).toBe(true)
    expect(first.settings.metronomeBpm).toBe(80)
  })

  it('conserve le choix du maintien d’écran et reste compatible avec les anciennes sauvegardes', () => {
    const disabled = normalizeBackup({ settings: { name: 'Damien', wakeLock: false } }, now)
    expect(disabled.settings).toEqual({ name: 'Damien', wakeLock: false, metronomeBpm: 80 })
    expect(parseBackup(serializeBackup(disabled)).settings).toEqual(disabled.settings)
    expect(normalizeBackup({ settings: { name: 'Damien' } }, now).settings.wakeLock).toBe(true)
    expect(normalizeBackup({ settings: { wakeLock: 'invalide' } }, now).settings.wakeLock).toBe(true)
  })

  it('sauvegarde le tempo global et le borne entre 30 et 240 BPM', () => {
    const data = normalizeBackup({ settings: { metronomeBpm: 96 } }, now)
    expect(data.settings.metronomeBpm).toBe(96)
    expect(parseBackup(serializeBackup(data)).settings.metronomeBpm).toBe(96)
    expect(normalizeBackup({ settings: { metronomeBpm: 500 } }, now).settings.metronomeBpm).toBe(240)
    expect(normalizeBackup({ settings: { metronomeBpm: 12 } }, now).settings.metronomeBpm).toBe(30)
    expect(normalizeBackup({ settings: { metronomeBpm: 'invalide' } }, now).settings.metronomeBpm).toBe(80)
  })
})
