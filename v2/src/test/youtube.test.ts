import { describe, expect, it } from 'vitest'
import { normalizeYoutubeUrl, safeYoutubeUrl } from '../lib/youtube'

describe('liens YouTube', () => {
  it.each([
    'https://www.youtube.com/watch?v=abc123',
    'https://youtu.be/abc123',
    'https://music.youtube.com/watch?v=abc123',
    'https://www.youtube-nocookie.com/embed/abc123'
  ])('accepte %s', value => {
    expect(normalizeYoutubeUrl(value)).toBe(value)
  })

  it.each([
    'http://youtu.be/abc123',
    'https://vimeo.com/123',
    'https://www.youtube.com.evil.fr/watch?v=abc',
    'javascript:alert(1)',
    'pas une URL'
  ])('refuse %s', value => {
    expect(() => normalizeYoutubeUrl(value)).toThrow()
    expect(safeYoutubeUrl(value)).toBeNull()
  })

  it('accepte un champ vide et nettoie les espaces', () => {
    expect(normalizeYoutubeUrl('')).toBe('')
    expect(normalizeYoutubeUrl('  https://youtu.be/abc123  ')).toBe('https://youtu.be/abc123')
    expect(safeYoutubeUrl('')).toBe('')
    expect(safeYoutubeUrl(null)).toBeNull()
  })
})
