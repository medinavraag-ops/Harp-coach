import { describe, expect, it } from 'vitest'
import { BLUES_BARS, BOOK_SONGS, EXERCISES, GELLING_EXERCISES, GELLING_PHASES, HARMONICA, LEXICON, PHASES, PROGRAM_EXERCISES, PROGRAM_PHASES, SONGS, STATUSES } from '../data'
import { BOOK_EXERCISES } from '../data/bookContent'
import { CHORD_LEXICON } from '../data/chordLexicon'
import { PROGRAM_EXERCISE_ASSIGNMENTS } from '../data/contentOrganization'
import { METHOD_EXERCISES, METHOD_SONGS } from '../data/methodContent'
import { MUSIC_LEXICON } from '../data/musicLexicon'
import { TECHNIQUE_LEXICON } from '../data/techniqueLexicon'

describe('contenus V1 et compléments V2', () => {
  it('conserve tout le programme initial et ajoute les compléments sans doublon', () => {
    expect(PROGRAM_PHASES).toHaveLength(13)
    expect(GELLING_PHASES).toHaveLength(1)
    expect(PHASES).toHaveLength(14)
    expect(PROGRAM_EXERCISES).toHaveLength(62)
    expect(GELLING_EXERCISES).toHaveLength(10)
    expect(EXERCISES).toHaveLength(48 + BOOK_EXERCISES.length + METHOD_EXERCISES.length)
    expect(BOOK_EXERCISES).toHaveLength(10)
    expect(METHOD_EXERCISES).toHaveLength(14)
    expect(SONGS).toHaveLength(13 + BOOK_SONGS.length + METHOD_SONGS.length)
    expect(BOOK_SONGS.map(song => song.id)).toEqual(['s14', 's15'])
    expect(METHOD_SONGS.map(song => song.id)).toEqual(['s16', 's17', 's18'])
    expect(STATUSES).toHaveLength(5)
    expect(LEXICON).toHaveLength(8)
    expect(LEXICON.slice(0, 5).flatMap(category => category.terms)).toHaveLength(27)
    expect(LEXICON.flatMap(category => category.terms)).toHaveLength(27 + MUSIC_LEXICON.terms.length + CHORD_LEXICON.terms.length + TECHNIQUE_LEXICON.terms.length)
    expect(new Set(EXERCISES.map(item => item.id)).size).toBe(EXERCISES.length)
    expect(new Set(SONGS.map(item => item.id)).size).toBe(SONGS.length)
  })

  it('répartit les compléments par thème et isole les leçons de Peter Gelling', () => {
    const complementary = [...BOOK_EXERCISES, ...METHOD_EXERCISES.filter(item => item.id.startsWith('dummy-'))]
    expect(complementary).toHaveLength(14)
    for (const item of complementary) {
      const containing = PROGRAM_PHASES.filter(phase => phase.exercises.some(exercise => exercise.id === item.id))
      expect(containing, item.id).toHaveLength(1)
      expect(containing[0].id, item.id).toBe(PROGRAM_EXERCISE_ASSIGNMENTS[item.id])
    }
    expect(PROGRAM_PHASES.some(phase => phase.id.startsWith('book-') || phase.id === 'method-dummies')).toBe(false)
    expect(PROGRAM_EXERCISE_ASSIGNMENTS).toMatchObject({
      'dummy-high': 'p1',
      'dummy-middle': 'p2',
      'dummy-leaps': 'p3',
      'book-eight': 'p4',
      'book-first': 'p11',
      'book-chromatic': 'p12'
    })
    for (const item of GELLING_EXERCISES) {
      expect(PROGRAM_PHASES.some(phase => phase.exercises.some(exercise => exercise.id === item.id))).toBe(false)
      expect(GELLING_PHASES[0].exercises.some(exercise => exercise.id === item.id)).toBe(true)
    }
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
