import { describe, expect, it } from 'vitest'
import { BLUES_BARS, BOOK_SONGS, EXERCISES, HARMONICA, LEXICON, PHASES, SONGS, STATUSES } from '../data'
import { BOOK_EXERCISES, BOOK_PHASES } from '../data/bookContent'
import { METHOD_EXERCISES, METHOD_PHASES, METHOD_SONGS } from '../data/methodContent'
import { MUSIC_LEXICON } from '../data/musicLexicon'
import { TECHNIQUE_LEXICON } from '../data/techniqueLexicon'

describe('contenus V1 et compléments V2', () => {
  it('conserve tout le programme initial et ajoute les compléments sans doublon', () => {
    expect(PHASES).toHaveLength(13 + BOOK_PHASES.length + METHOD_PHASES.length)
    expect(EXERCISES).toHaveLength(48 + BOOK_EXERCISES.length + METHOD_EXERCISES.length)
    expect(BOOK_EXERCISES).toHaveLength(10)
    expect(METHOD_EXERCISES).toHaveLength(14)
    expect(SONGS).toHaveLength(13 + BOOK_SONGS.length + METHOD_SONGS.length)
    expect(BOOK_SONGS.map(song => song.id)).toEqual(['s14', 's15'])
    expect(METHOD_SONGS.map(song => song.id)).toEqual(['s16', 's17', 's18'])
    expect(STATUSES).toHaveLength(5)
    expect(LEXICON).toHaveLength(7)
    expect(LEXICON.slice(0, 5).flatMap(category => category.terms)).toHaveLength(27)
    expect(LEXICON.flatMap(category => category.terms)).toHaveLength(27 + MUSIC_LEXICON.terms.length + TECHNIQUE_LEXICON.terms.length)
    expect(new Set(EXERCISES.map(item => item.id)).size).toBe(EXERCISES.length)
    expect(new Set(SONGS.map(item => item.id)).size).toBe(SONGS.length)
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
