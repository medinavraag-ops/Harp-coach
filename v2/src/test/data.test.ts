import { describe, expect, it } from 'vitest'
import { BLUES_BARS, EXERCISES, PHASES, SONGS, STATUSES } from '../data'

describe('contenus repris de la V1', () => {
  it('conserve tout le programme et les chansons', () => {
    expect(PHASES).toHaveLength(13)
    expect(EXERCISES).toHaveLength(48)
    expect(SONGS).toHaveLength(13)
    expect(STATUSES).toHaveLength(5)
    expect(new Set(EXERCISES.map(item => item.id)).size).toBe(48)
    expect(new Set(SONGS.map(item => item.id)).size).toBe(13)
  })

  it('conserve la grille de blues et les paroles existantes', () => {
    expect(BLUES_BARS).toHaveLength(12)
    expect(BLUES_BARS.map(bar => bar.degree).join(' ')).toBe('I I I I IV IV I I V IV I V')
    expect(SONGS.find(song => song.id === 's3')?.tabs?.[0].lyric).toBe('Oh when the saints')
    expect(SONGS.find(song => song.id === 's10')?.tabs?.[4].lyric).toBeUndefined()
  })
})
