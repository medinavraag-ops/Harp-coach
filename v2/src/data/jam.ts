import { youtubeSearchUrl } from '../lib/youtube'
import type { JamLink } from '../types'

export const JAM_TRACKS: JamLink[] = [
  {
    id: 'builtin-jam-g-60',
    title: 'Blues en Sol · 60 BPM',
    description: 'Vidéo de Cliff Smith Backing Tracks, lisible dans l’appli. Un blues 12 mesures lent pour installer le draw chord et respirer.',
    category: 'Blues',
    key: 'Sol',
    position: '2e position · harmonica en Do',
    bpm: 60,
    url: 'https://www.youtube.com/watch?v=utYggSK_vps'
  },
  {
    id: 'builtin-jam-g-90',
    title: 'Blues en Sol · 90 BPM',
    description: 'Vidéo de Stu Studio, lisible dans l’appli. Un blues en Sol avec basses et batterie pour travailler motifs et silences.',
    category: 'Blues',
    key: 'Sol',
    position: '2e position · harmonica en Do',
    bpm: 90,
    url: 'https://www.youtube.com/watch?v=_LYRAYuHcFU'
  },
  {
    id: 'builtin-jam-c-80',
    title: 'Blues en Do · 80 BPM',
    description: 'Vidéo de Big Jam Tracks, lisible dans l’appli. Une grille en Do avec basse et batterie pour jouer en première position.',
    category: 'Blues',
    key: 'Do',
    position: '1re position · harmonica en Do',
    bpm: 80,
    url: 'https://www.youtube.com/watch?v=8jrexPYJjF0'
  },
  {
    id: 'builtin-jam-d-minor-70',
    title: 'Ré dorien · 70 BPM',
    description: 'Vidéo de Reedz Jam Tracks, lisible dans l’appli. Une ballade acoustique en Ré dorien pour explorer la troisième position.',
    category: 'Modal',
    key: 'Ré dorien',
    position: '3e position · harmonica en Do',
    bpm: 70,
    url: 'https://www.youtube.com/watch?v=2yLCqv4rtj4'
  },
  {
    id: 'builtin-jam-saints-80',
    title: 'When the Saints · jam traditionnel',
    description: 'Un morceau traditionnel pour jam en première position, avec une mélodie facile à reconnaître. Recherche YouTube.',
    category: 'Traditionnel',
    key: 'Do',
    position: '1re position · harmonica en Do',
    bpm: 80,
    url: youtubeSearchUrl('When the Saints harmonica backing track 80 bpm')
  },
  {
    id: 'builtin-jam-amazing-grace-60',
    title: 'Amazing Grace · jam traditionnel',
    description: 'Un tempo lent pour travailler les notes tenues et l’improvisation mélodique en première position. Recherche YouTube.',
    category: 'Traditionnel',
    key: 'Do',
    position: '1re position · harmonica en Do',
    bpm: 60,
    url: youtubeSearchUrl('Amazing Grace harmonica backing track 60 bpm')
  }
]
