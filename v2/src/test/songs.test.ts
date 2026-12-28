import { describe, expect, it } from 'vitest'
import { normalizeBackup } from '../lib/backup'
import { updateSongInData } from '../lib/songs'

const data = normalizeBackup({
  customSongs: [{ id: 'custom-1', title: 'Morceau', suggestedBpm: 70 }],
  customLicks: [{ id: 'lick-1', title: 'Lick', suggestedBpm: 60 }],
  customRiffs: [{ id: 'riff-1', title: 'Riff', suggestedBpm: 80 }]
}, '2026-01-02T03:04:05.000Z')

describe('modification des chansons', () => {
  it('met à jour un morceau personnel sans muter les données précédentes', () => {
    const updated = updateSongInData(data, 'custom-1', { suggestedBpm: 96, youtubeUrl: 'https://youtu.be/abc123' })
    expect(updated.customSongs[0].suggestedBpm).toBe(96)
    expect(updated.customSongs[0].youtubeUrl).toBe('https://youtu.be/abc123')
    expect(updated.customSongs[0].title).toBe('Morceau')
    expect(data.customSongs[0].suggestedBpm).toBe(70)
    expect(data.customSongs[0].youtubeUrl).toBeUndefined()
  })

  it('enregistre les modifications d’une chanson intégrée dans ses surcharges', () => {
    const updated = updateSongInData(data, 's1', { title: 'Titre modifié', suggestedBpm: 88 })
    expect(updated.songOverrides.s1.title).toBe('Titre modifié')
    expect(updated.songOverrides.s1.suggestedBpm).toBe(88)
    expect(updated.customSongs).toEqual(data.customSongs)
  })

  it('prend aussi en charge les licks et riffs personnels', () => {
    const withLick = updateSongInData(data, 'lick-1', { suggestedBpm: 72 })
    const withRiff = updateSongInData(withLick, 'riff-1', { suggestedBpm: 92 })
    expect(withRiff.customLicks[0].suggestedBpm).toBe(72)
    expect(withRiff.customRiffs[0].suggestedBpm).toBe(92)
  })
})
