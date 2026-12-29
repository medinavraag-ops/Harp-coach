import { describe, expect, it } from 'vitest'
import { formatDuration, recordingExtension, recordingFilename } from '../lib/recordings'

describe('enregistrements audio', () => {
  it('formate les durées', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(65.9)).toBe('1:05')
    expect(formatDuration(600)).toBe('10:00')
    expect(formatDuration(-2)).toBe('0:00')
  })

  it('choisit une extension adaptée au format du navigateur', () => {
    expect(recordingExtension('audio/webm;codecs=opus')).toBe('webm')
    expect(recordingExtension('audio/mp4')).toBe('m4a')
    expect(recordingExtension('audio/ogg;codecs=opus')).toBe('ogg')
    expect(recordingExtension('audio/aac')).toBe('aac')
    expect(recordingExtension('application/inconnue')).toBe('bin')
  })

  it('crée un nom de téléchargement sûr et daté', () => {
    expect(recordingFilename({
      exerciseId: 'impro/maison test',
      createdAt: '2026-12-29T10:00:00.000Z',
      mimeType: 'audio/webm;codecs=opus'
    })).toBe('harpcoach-impro-maison-test-2026-12-29.webm')
  })

  it('distingue les prises de chansons dans les noms de fichiers', () => {
    expect(recordingFilename({
      exerciseId: 'song-s1',
      createdAt: '2026-12-29T10:00:00.000Z',
      mimeType: 'audio/mp4'
    })).toBe('harpcoach-song-s1-2026-12-29.m4a')
  })
})
