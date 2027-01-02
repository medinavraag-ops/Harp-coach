import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChordsPositionsView } from '../components/ChordsPositionsView'
import { ExercisesView } from '../components/ExercisesView'
import { HarmonicaChart } from '../components/HarmonicaChart'
import { SongsView } from '../components/SongsView'
import { EXERCISES, HARMONICA, LEXICON, SONGS } from '../data'
import { exerciseIdsForSong, songIdsForExercise } from '../data/contentLinks'
import { METHOD_EXERCISES, METHOD_PHASES, METHOD_SONGS } from '../data/methodContent'
import { BLUES_SCALES } from '../data/scaleContent'
import { normalizeBackup } from '../lib/backup'
import type { Tab, TabNote } from '../types'

const noop = () => undefined
const data = normalizeBackup({})

function exercise(id: string) {
  const result = EXERCISES.find(item => item.id === id)
  if (!result) throw new Error(`Exercice introuvable : ${id}`)
  return result
}

function song(id: string) {
  const result = SONGS.find(item => item.id === id)
  if (!result) throw new Error(`Chanson introuvable : ${id}`)
  return result
}

function midis(tab: Tab): number[] {
  return tab.notes.flatMap((note: TabNote) => {
    if (note.sep || note.gliss || note.rest) return []
    const holes = Array.isArray(note.h) ? note.h : [note.h]
    return holes.map(hole => {
      if (hole === undefined) throw new Error(`Trou absent dans ${tab.label}`)
      const base = note.d === 'd' || note.d === 'bd'
        ? HARMONICA.drawMidi[hole - 1]
        : HARMONICA.blowMidi[hole - 1]
      return base - (note.d === 'bd' || note.d === 'bb' ? note.b ?? 1 : 0)
    })
  })
}

describe('méthodes Harmonica For Dummies et 10 Easy Lessons', () => {
  it('couvre les deux PDF avec quatorze exercices et trois arrangements traditionnels', () => {
    expect(METHOD_PHASES).toHaveLength(2)
    expect(METHOD_EXERCISES).toHaveLength(14)
    expect(METHOD_EXERCISES.filter(item => item.id.startsWith('gelling-')).map(item => item.id)).toEqual([
      'gelling-01', 'gelling-02', 'gelling-03', 'gelling-04', 'gelling-05',
      'gelling-06', 'gelling-07', 'gelling-08', 'gelling-09', 'gelling-10'
    ])
    expect(METHOD_SONGS.map(item => item.id)).toEqual(['s16', 's17', 's18'])
    expect(METHOD_SONGS.find(item => item.id === 's16')?.meter).toBe('4/4')
    for (const item of METHOD_EXERCISES) {
      expect(item.why?.length, item.id).toBeGreaterThan(20)
      expect(item.steps?.length, item.id).toBeGreaterThanOrEqual(3)
      expect(item.tag, item.id).toMatch(/Chapitre 5|Leçon \d+/)
    }
    for (const item of METHOD_SONGS) {
      expect(item.tabs?.length, item.id).toBeGreaterThanOrEqual(2)
      expect(item.meter, item.id).toBeTypeOf('string')
      expect(item.tabs?.every(tab => tab.lyric === undefined), item.id).toBe(true)
    }

    const html = renderToString(<ExercisesView data={data} selectedId="dummy-leaps" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('Harmonica For Dummies')
    expect(html).toContain('Teach Yourself Blues Harmonica')
    expect(html).toContain('Twinkle, Twinkle, Little Star')
    expect(html).toContain('Frère Jacques')
    expect(html).toContain('aria-haspopup="dialog"')
  })

  it('vérifie chaque hauteur des quatre gammes, bends compris', () => {
    const expected: Record<string, number[]> = {
      'g-major-pentatonic': [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91],
      'g-minor-pentatonic': [60, 62, 65, 67, 70, 72, 74, 77, 79],
      'g-blues': [60, 62, 65, 67, 70, 72, 73, 74, 77, 79],
      'd-blues': [74, 77, 79, 80, 81, 84, 86]
    }
    expect(BLUES_SCALES).toHaveLength(4)
    for (const scale of BLUES_SCALES) {
      expect(midis(scale.tab), scale.id).toEqual(expected[scale.id])
    }
    expect(BLUES_SCALES.find(scale => scale.id === 'g-minor-pentatonic')?.degrees).toBe('1–♭3–4–5–♭7–8')
    expect(BLUES_SCALES.find(scale => scale.id === 'g-blues')?.degrees).toBe('1–♭3–4–♭5–5–♭7–8')
  })

  it('vérifie le cross harp, la 3e position et les limites des bends', () => {
    const crossHarp = exercise('gelling-02').tabs!
    expect(midis(crossHarp[0])).toEqual([67, 67, 79, 91])
    expect(midis(crossHarp[1])).toEqual([67, 69, 71, 72, 74, 76, 77, 79])

    const eighthNotes = exercise('gelling-03').tabs![0]
    expect(eighthNotes.notes).toHaveLength(17)
    expect(eighthNotes.hint).toContain('Huit positions par mesure')

    const thirdPosition = exercise('gelling-09')
    expect(thirdPosition.steps?.join(' ')).toContain('trous 1, 4 et 8 aspirés')
    expect(thirdPosition.steps?.join(' ')).toContain('trou 5 aspiré donne Fa, pas Ré')
    expect(midis(thirdPosition.tabs![0])).toEqual([74, 77, 79, 80, 81, 84, 86])

    const bends = exercise('gelling-07')
    expect(bends.steps?.join(' ')).toContain('Ne cherche pas de bend sur le 5 aspiré')
    for (const tab of bends.tabs ?? []) {
      for (const note of tab.notes) {
        if (note.d === 'bd' || note.d === 'bb') expect(note.h).not.toBe(5)
      }
    }
    expect(renderToString(<HarmonicaChart />)).toContain('ne permettent pas de bend standard')
    expect(renderToString(<ChordsPositionsView />)).toContain('Trous 1, 4 et 8 aspirés · Ré')
  })

  it('vérifie les mélodies simplifiées et la correction du 6/8', () => {
    const twinkle = song('s18')
    expect(twinkle.tabs).toHaveLength(2)
    expect(twinkle.tips).toContain('1–2–1')
    expect(midis(twinkle.tabs![0])).toEqual([72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72])
    expect(midis(twinkle.tabs![1])).toEqual([79, 79, 77, 77, 76, 76, 74, 79, 79, 77, 77, 76, 76, 74])
    expect(song('s16').meter).toBe('4/4')
    expect(song('s17').meter).toBe('4/4')

    const risingSun = song('s10')
    expect(risingSun.meter).toBe('6/8')
    expect(risingSun.timeSignature).toBe(6)
    expect(risingSun.position).toBe('3e')
    expect(risingSun.desc).toContain('6/8')
    expect(risingSun.desc).not.toContain('Une valse (3 temps)')
    expect(risingSun.tempoInfo).toContain('3e position')
    expect(risingSun.tempoInfo).not.toContain('1re position')
    const html = renderToString(<SongsView data={data} selectedId="s10" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />)
    expect(html).toContain('6/8')
    expect(html).not.toContain('Valse a 3 temps')
  })

  it('vérifie les nouveaux liens et les définitions de méthode', () => {
    expect(songIdsForExercise('dummy-high')).toEqual(['s10', 's8'])
    expect(exerciseIdsForSong('s18')).toEqual(['dummy-leaps', 'dummy-phrases', 'gelling-03'])
    expect(exerciseIdsForSong('s10')).toEqual(['book-high', 'dummy-high', 'gelling-10'])

    const terms = LEXICON.flatMap(category => category.terms)
    for (const word of ['Pentatonique', 'Gamme blues', 'Quick IV', 'Call and response', 'Swing', 'Shuffle']) {
      const term = terms.find(item => item.word === word)
      expect(term, word).toBeDefined()
      expect(term?.def.length, word).toBeGreaterThan(20)
    }
    expect(terms.find(item => item.word === 'Quick IV')?.def).toContain('mesure 2')
    expect(terms.find(item => item.word === 'Gamme blues')?.def).toContain('♭5')
  })
})
