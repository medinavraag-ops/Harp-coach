import { describe, expect, it } from 'vitest'
import { PHASES } from '../data'
import { findNextExercise, getProgressStats } from '../lib/progress'

describe('progression', () => {
  it('calcule les statistiques sans dépasser les bornes', () => {
    const stats = getProgressStats({ a: { status: 4 }, b: { status: 2 }, c: { status: 9 } }, ['a', 'b', 'c', 'd'])
    expect(stats).toEqual({ total: 4, mastered: 2, inProgress: 1, percent: 63 })
    expect(getProgressStats({}, []).percent).toBe(0)
  })

  it('propose le premier exercice non maîtrisé', () => {
    const firstId = PHASES[0].exercises[0].id
    const next = findNextExercise(PHASES, { [firstId]: { status: 4 } })
    expect(next?.exercise.id).toBe(PHASES[0].exercises[1].id)
  })
})
