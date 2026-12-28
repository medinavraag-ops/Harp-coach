import type { Exercise, Phase, ProgressEntry } from '../types'

export interface ProgressStats {
  total: number
  mastered: number
  inProgress: number
  percent: number
}

export function getProgressStats(
  progress: Record<string, ProgressEntry>,
  ids: string[]
): ProgressStats {
  const total = ids.length
  const values = ids.map(id => Math.min(4, Math.max(0, progress[id]?.status ?? 0)))
  const mastered = values.filter(status => status === 4).length
  const inProgress = values.filter(status => status > 0 && status < 4).length
  const percent = total === 0 ? 0 : Math.round(values.reduce((sum, status) => sum + status, 0) / (total * 4) * 100)
  return { total, mastered, inProgress, percent }
}

export function findNextExercise(
  phases: Phase[],
  progress: Record<string, ProgressEntry>
): { phase: Phase; exercise: Exercise } | null {
  for (const phase of phases) {
    const exercise = phase.exercises.find(item => (progress[item.id]?.status ?? 0) < 4)
    if (exercise) return { phase, exercise }
  }
  return null
}
