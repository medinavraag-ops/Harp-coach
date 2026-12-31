export const EXERCISE_SONG_LINKS: Record<string, string[]> = {
  p1e7: ['s8'],
  p2e3: ['s2'],
  p3e2: ['s14'],
  p7e2: ['s15'],
  p9e1: ['s11'],
  p11e1: ['s5', 's7'],
  p11e2: ['s5', 's7'],
  'book-tabs': ['s14'],
  'book-lick': ['s5'],
  'book-low': ['s1'],
  'book-high': ['s10'],
  'book-first': ['s2', 's8'],
  'book-saints': ['s3']
}

export function songIdsForExercise(exerciseId: string): string[] {
  return EXERCISE_SONG_LINKS[exerciseId] ?? []
}

export function exerciseIdsForSong(songId: string): string[] {
  return Object.entries(EXERCISE_SONG_LINKS)
    .filter(([, songIds]) => songIds.includes(songId))
    .map(([exerciseId]) => exerciseId)
}
