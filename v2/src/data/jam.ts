import { youtubeSearchUrl } from '../lib/youtube'
import type { JamLink } from '../types'

export const JAM_TRACKS: JamLink[] = [
  {
    id: 'builtin-jam-g-60',
    title: 'Blues en Sol · 60 BPM',
    description: 'Un blues 12 mesures lent pour installer le draw chord et prendre le temps de respirer. Recherche YouTube de backing track.',
    category: 'Blues',
    key: 'Sol',
    position: '2e position · harmonica en Do',
    bpm: 60,
    url: youtubeSearchUrl('12 bar blues backing track G 60 bpm harmonica')
  },
  {
    id: 'builtin-jam-g-90',
    title: 'Blues en Sol · 90 BPM',
    description: 'Le même terrain de jam avec plus de mouvement pour travailler les motifs et les silences. Recherche YouTube de backing track.',
    category: 'Blues',
    key: 'Sol',
    position: '2e position · harmonica en Do',
    bpm: 90,
    url: youtubeSearchUrl('12 bar blues backing track G 90 bpm harmonica')
  },
  {
    id: 'builtin-jam-c-80',
    title: 'Blues en Do · 80 BPM',
    description: 'Une grille en Do pour jouer en première position et retrouver facilement ta note maison. Recherche YouTube de backing track.',
    category: 'Blues',
    key: 'Do',
    position: '1re position · harmonica en Do',
    bpm: 80,
    url: youtubeSearchUrl('12 bar blues backing track C 80 bpm harmonica')
  },
  {
    id: 'builtin-jam-d-minor-70',
    title: 'Mineur en Ré · 70 BPM',
    description: 'Une ambiance mineure pour explorer la troisième position et les phrases plus sombres. Recherche YouTube de backing track.',
    category: 'Mineur',
    key: 'Ré mineur',
    position: '3e position · harmonica en Do',
    bpm: 70,
    url: youtubeSearchUrl('D minor backing track 70 bpm harmonica')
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
