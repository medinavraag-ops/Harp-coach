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
  'book-saints': ['s3'],
  'dummy-middle': ['s16', 's17', 's15'],
  'dummy-leaps': ['s18', 's14'],
  'dummy-high': ['s10', 's8'],
  'dummy-phrases': ['s16', 's17', 's18'],
  'gelling-01': ['s5'],
  'gelling-02': ['s5'],
  'gelling-03': ['s18', 's5'],
  'gelling-04': ['s1'],
  'gelling-05': ['s5'],
  'gelling-06': ['s7'],
  'gelling-07': ['s11'],
  'gelling-08': ['s5'],
  'gelling-10': ['s10']
}

export function songIdsForExercise(exerciseId: string): string[] {
  return EXERCISE_SONG_LINKS[exerciseId] ?? []
}

export function exerciseIdsForSong(songId: string): string[] {
  return Object.entries(EXERCISE_SONG_LINKS)
    .filter(([, songIds]) => songIds.includes(songId))
    .map(([exerciseId]) => exerciseId)
}
