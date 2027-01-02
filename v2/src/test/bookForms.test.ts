import { describe, expect, it } from 'vitest'
import { BOOK_EXERCISES } from '../data/bookContent'

describe('forme de blues en 8 mesures du document Yerxa', () => {
  it('corrige la grille selon le schéma 17-1 sans recopier une tablature du livre', () => {
    const exercise = BOOK_EXERCISES.find(item => item.id === 'book-eight')
    expect(exercise).toBeDefined()
    expect(exercise?.title).toBe('Compter la forme de base en 8 mesures')
    const tab = exercise?.tabs?.[0]
    expect(tab).toBeDefined()
    const form = tab?.notes.map(note => note.sep ? '|' : `${note.d}${note.h}`)
    expect(form).toEqual([
      'd2', '|',
      'd2', '|',
      'b4', '|',
      'b4', '|',
      'd2', '|',
      'd4', '|',
      'd2', 'b4', '|',
      'd2', 'd4', '|'
    ])
    expect(tab?.notes).toHaveLength(18)
    expect(tab?.hint).toContain('I | I7 | IV | IV7 | I | V | I→IV | I→V')
    expect(tab?.hint).toContain('Variante : V en mesure 2')
    expect(tab?.hint).toContain('changement à mi-mesure')
    expect(tab?.hint).toContain('pas une transcription')
    expect(exercise?.steps?.join(' ')).toContain('quatre phrases de deux mesures')
    expect(exercise?.steps?.join(' ')).toContain('remplace le I7 de la mesure 2 par V')
    expect(exercise?.steps?.join(' ')).toContain('IV ne suit pas immédiatement V')
    expect(tab?.hint).not.toContain('I–I–IV–IV–I–V–IV–I')
  })
})
