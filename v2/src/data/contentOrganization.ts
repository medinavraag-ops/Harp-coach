import type { Phase } from '../types'

export const PROGRAM_EXERCISE_ASSIGNMENTS: Record<string, string> = {
  'book-low': 'p1',
  'dummy-high': 'p1',
  'book-tabs': 'p2',
  'dummy-middle': 'p2',
  'book-high': 'p3',
  'dummy-leaps': 'p3',
  'dummy-phrases': 'p3',
  'book-eight': 'p4',
  'book-saints': 'p4',
  'book-lick': 'p11',
  'book-first': 'p11',
  'book-third': 'p11',
  'book-minor': 'p11',
  'book-chromatic': 'p12'
}

const PHASE_CORRECTIONS: Record<string, Partial<Phase>> = {
  p11: {
    title: 'Positions et langage blues',
    subtitle: '1re, 2e et 3e positions · accords et licks'
  },
  p12: {
    title: 'Techniques avancées et chromatique',
    subtitle: 'Overblows, overdraws et harmonica chromatique'
  }
}

export function organizeProgramPhases(legacyPhases: Phase[], additionalPhases: Phase[]): Phase[] {
  const additionalExercises = additionalPhases.flatMap(phase => phase.exercises)
  const additionalIds = new Set(additionalExercises.map(exercise => exercise.id))
  const legacyIds = new Set(legacyPhases.map(phase => phase.id))

  for (const exercise of additionalExercises) {
    const target = PROGRAM_EXERCISE_ASSIGNMENTS[exercise.id]
    if (!target || !legacyIds.has(target)) throw new Error(`Thème manquant pour l’exercice ${exercise.id}`)
  }
  for (const id of Object.keys(PROGRAM_EXERCISE_ASSIGNMENTS)) {
    if (!additionalIds.has(id)) throw new Error(`Exercice complémentaire manquant : ${id}`)
  }

  return legacyPhases.map(phase => ({
    ...phase,
    ...PHASE_CORRECTIONS[phase.id],
    exercises: [
      ...phase.exercises,
      ...additionalExercises.filter(exercise => PROGRAM_EXERCISE_ASSIGNMENTS[exercise.id] === phase.id)
    ]
  }))
}
