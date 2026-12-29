import { describe, expect, it } from 'vitest'
import { normalizeYoutubeUrl, safeYoutubeUrl, youtubeEmbedUrl, youtubeSearchUrl, youtubeVideoId } from '../lib/youtube'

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

  it('construit une recherche YouTube encodée et valide', () => {
    const url = youtubeSearchUrl('blues en Sol 60 bpm')
    expect(url).toBe('https://www.youtube.com/results?search_query=blues%20en%20Sol%2060%20bpm')
    expect(safeYoutubeUrl(url)).toBe(url)
  })

  it.each([
    ['https://www.youtube.com/watch?v=utYggSK_vps', 'utYggSK_vps'],
    ['https://youtu.be/_LYRAYuHcFU', '_LYRAYuHcFU'],
    ['https://www.youtube.com/shorts/8jrexPYJjF0', '8jrexPYJjF0'],
    ['https://www.youtube-nocookie.com/embed/2yLCqv4rtj4', '2yLCqv4rtj4']
  ])('convertit %s en lecteur intégré', (value, id) => {
    expect(youtubeVideoId(value)).toBe(id)
    expect(youtubeEmbedUrl(value)).toBe(`https://www.youtube-nocookie.com/embed/${id}`)
  })

  it('ne transforme pas une recherche, une playlist ou une URL invalide en lecteur', () => {
    expect(youtubeEmbedUrl(youtubeSearchUrl('blues'))).toBeNull()
    expect(youtubeEmbedUrl('https://www.youtube.com/playlist?list=PLdo6uKm95Jo0')).toBeNull()
    expect(youtubeEmbedUrl('https://vimeo.com/123')).toBeNull()
  })
})
