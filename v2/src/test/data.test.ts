import { describe, expect, it } from 'vitest'
import { BLUES_BARS, EXERCISES, HARMONICA, LEXICON, PHASES, SONGS, STATUSES } from '../data'
import { MUSIC_LEXICON } from '../data/musicLexicon'

describe('contenus repris de la V1', () => {
  it('conserve tout le programme, les chansons et le lexique', () => {
    expect(PHASES).toHaveLength(13)
    expect(EXERCISES).toHaveLength(48)
    expect(SONGS).toHaveLength(13)
    expect(STATUSES).toHaveLength(5)
    expect(LEXICON).toHaveLength(6)
    expect(LEXICON.slice(0, 5).flatMap(category => category.terms)).toHaveLength(27)
    expect(LEXICON.flatMap(category => category.terms)).toHaveLength(27 + MUSIC_LEXICON.terms.length)
    expect(new Set(EXERCISES.map(item => item.id)).size).toBe(48)
    expect(new Set(SONGS.map(item => item.id)).size).toBe(13)
  })

  it('précise la blue note du 2 aspiré bendé dans la V2', () => {
    const blueNote = LEXICON.flatMap(category => category.terms).find(term => term.word === 'Blue note')
    expect(blueNote?.def).toContain('la blue note du 2 aspiré')
    expect(blueNote?.def).toContain('en bendant le Sol vers Fa')
    expect(blueNote?.def).toContain('sans bend, le 2 aspiré reste la note maison')
    expect(blueNote?.def).not.toContain('le Do soufflé')
  })

  it('conserve la grille de blues, les paroles et les données Richter', () => {
    expect(BLUES_BARS).toHaveLength(12)
    expect(BLUES_BARS.map(bar => bar.degree).join(' ')).toBe('I I I I IV IV I I V IV I V')
    expect(SONGS.find(song => song.id === 's3')?.tabs?.[0].lyric).toBe('Oh when the saints')
    expect(SONGS.find(song => song.id === 's10')?.tabs?.[4].lyric).toBeUndefined()
    expect(HARMONICA.blowMidi).toHaveLength(10)
    expect(HARMONICA.drawMidi).toHaveLength(10)
    expect(HARMONICA.maxBendSemitones.bd).toEqual([1, 2, 3, 1, 0, 1, 0, 0, 0, 0])
    expect(HARMONICA.maxBendSemitones.bb).toEqual([0, 0, 0, 0, 0, 0, 0, 1, 1, 2])
  })
})
