import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChordsPositionsView } from '../components/ChordsPositionsView'
import { ExercisesView } from '../components/ExercisesView'
import { SongsView } from '../components/SongsView'
import { EXERCISES, HARMONICA, LEXICON, PHASES, SONGS } from '../data'
import { BOOK_EXERCISES, BOOK_REFERENCES } from '../data/bookContent'
import { EXERCISE_SONG_LINKS, exerciseIdsForSong } from '../data/contentLinks'
import { IMPROVISATION_EXERCISES } from '../data/improvisation'
import { normalizeBackup } from '../lib/backup'
import { foldGlossaryText } from '../lib/glossary'
import type { Tab, TabNote } from '../types'

const noop = () => undefined
const data = normalizeBackup({})
const directions = new Set(['b', 'd', 'bd', 'bb', 'ob', 'od'])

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

function naturalMidis(tab: Tab): number[] {
  return tab.notes.flatMap((note: TabNote) => {
    if (note.sep || note.gliss || note.rest) return []
    if (note.d !== 'b' && note.d !== 'd') throw new Error(`Note non naturelle dans ${tab.label}`)
    const holes = Array.isArray(note.h) ? note.h : [note.h]
    return holes.map(hole => {
      if (hole === undefined) throw new Error(`Trou absent dans ${tab.label}`)
      return note.d === 'd' ? HARMONICA.drawMidi[hole - 1] : HARMONICA.blowMidi[hole - 1]
    })
  })
}

describe('audit complet des contenus V2', () => {
  it('rend chaque exercice et chaque chanson sans exception', () => {
    for (const item of EXERCISES) {
      const html = renderToString(<ExercisesView data={data} selectedId={item.id} onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
      expect(html, item.id).toContain('exercise-detail')
      expect(html.length, item.id).toBeGreaterThan(1000)
    }
    for (const item of SONGS) {
      const html = renderToString(<SongsView data={data} selectedId={item.id} onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />)
      expect(html, item.id).toContain('song-detail')
      expect(html.length, item.id).toBeGreaterThan(1000)
    }
  })

  it('valide les identifiants, les notes, les bends, les sources et les liens', () => {
    const allIds = [...EXERCISES, ...SONGS].map(item => item.id)
    expect(new Set(allIds).size).toBe(allIds.length)

    for (const item of [...EXERCISES, ...SONGS]) {
      expect(item.title.trim(), item.id).not.toBe('')
      for (const tab of item.tabs ?? []) {
        expect(tab.label.trim(), item.id).not.toBe('')
        expect(tab.notes.length, `${item.id} · ${tab.label}`).toBeGreaterThan(0)
        if (tab.sourceUrl) expect(tab.sourceUrl, item.id).toMatch(/^https:\/\//)
        for (const note of tab.notes) {
          if (note.sep || note.gliss || note.rest) continue
          const holes = Array.isArray(note.h) ? note.h : [note.h]
          expect(holes.length, item.id).toBeGreaterThan(0)
          for (const hole of holes) {
            expect(Number.isInteger(hole) && hole !== undefined && hole >= 1 && hole <= 10, `${item.id} · ${tab.label}`).toBe(true)
          }
          expect(directions.has(note.d ?? ''), `${item.id} · ${tab.label}`).toBe(true)
          if (note.d === 'bd' || note.d === 'bb') {
            const hole = holes[0]
            const maximum = hole === undefined ? 0 : HARMONICA.maxBendSemitones[note.d][hole - 1]
            expect(note.b !== undefined && note.b >= 1 && note.b <= maximum, `${item.id} · ${tab.label}`).toBe(true)
          }
        }
      }
    }

    for (const [exerciseId, songIds] of Object.entries(EXERCISE_SONG_LINKS)) {
      expect(exercise(exerciseId).id).toBe(exerciseId)
      expect(new Set(songIds).size).toBe(songIds.length)
      for (const songId of songIds) {
        expect(song(songId).id).toBe(songId)
        expect(exerciseIdsForSong(songId)).toContain(exerciseId)
      }
    }
  })

  it('verifie les corrections musicales et les nouveaux voicings', () => {
    const split = exercise('p10e4').tabs![0]
    expect(split.label).toBe('Split octave trous 1 et 4')
    expect(split.notes.every(note => Array.isArray(note.h) && note.h.join(',') === '1,4')).toBe(true)
    const splitMidis = naturalMidis(split)
    expect(splitMidis[1] - splitMidis[0]).toBe(12)

    const secondPosition = exercise('p11e1').steps!.join(' ')
    expect(secondPosition).toContain('2 aspiré')
    expect(secondPosition).toContain('deux demi-tons vers Fa')
    expect(secondPosition).not.toContain('Do soufflé')
    expect(IMPROVISATION_EXERCISES.find(item => item.id === 'impro-blue-note')?.steps[0]).toContain('↓2♭♭')

    const minorMidis = naturalMidis(exercise('book-minor').tabs![0])
    expect(minorMidis.slice(0, 3)).toEqual([74, 77, 81])
    expect(minorMidis[1] - minorMidis[0]).toBe(3)
    expect(minorMidis[2] - minorMidis[1]).toBe(4)
    expect(naturalMidis(exercise('book-third').tabs![0])).toEqual([74, 76, 77, 79, 81, 83, 84, 86])

    const theory = renderToString(<ChordsPositionsView />)
    expect(theory).toContain('Ré mineur (substitut du V)')
    expect(theory).toContain('Aspirer les trous 4 à 6')
    expect(theory).toContain('Ré–Fa–La')
    expect(theory).not.toContain('Aspirer les trous 3 à 5')
  })

  it('verifie les coquilles corrigées et les definitions du lexique', () => {
    const content = JSON.stringify(PHASES)
    for (const typo of ['baisssée', 'hacjhe', 'Au debut', 'velocite', 'Do soufflé crée', 'T et L alternés', '!Ah-', 'Improvisse', 'rythme regular', 'reduce le']) {
      expect(content, typo).not.toContain(typo)
    }

    const terms = LEXICON.flatMap(category => category.terms)
    expect(new Set(terms.map(term => foldGlossaryText(term.word))).size).toBe(terms.length)
    for (const term of terms) expect(term.def.trim().length, term.word).toBeGreaterThan(20)
    const measure = terms.find(term => term.word === 'Mesure')!
    const barline = terms.find(term => term.word === 'Barre de mesure')!
    expect(measure.aliases).not.toContain('Barre de mesure')
    expect(barline.def).not.toBe(measure.def)
  })

  it('documente les compléments originaux et leurs références publiques', () => {
    expect(BOOK_EXERCISES).toHaveLength(10)
    for (const item of BOOK_EXERCISES) {
      expect(item.why?.length, item.id).toBeGreaterThan(20)
      expect(item.steps?.length, item.id).toBeGreaterThanOrEqual(3)
      expect(item.tag, item.id).toContain('Chapitre')
    }
    expect(BOOK_REFERENCES.archiveUrl).toMatch(/^https:\/\/archive\.org\//)
    expect(BOOK_REFERENCES.contentsUrl).toMatch(/^https:\/\//)
    expect(BOOK_REFERENCES.audioUrl).toMatch(/^https:\/\/www\.dummies\.com\//)
    expect(song('s14').tabs).toHaveLength(4)
    expect(song('s15').tabs).toHaveLength(2)
  })
})
