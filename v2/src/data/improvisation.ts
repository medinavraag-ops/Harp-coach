import type { ImproExercise } from '../types'

export const IMPROVISATION_KEYS = [
  {
    position: '1re · Straight harp',
    key: 'Do majeur',
    mode: 'Ionien',
    notes: 'Do Ré Mi Fa Sol La Si',
    home: '↑4 · Do',
    use: 'Mélodies, folk et chansons'
  },
  {
    position: '2e · Cross harp',
    key: 'Sol blues',
    mode: 'Mixolydien',
    notes: 'Sol La Si Do Ré Mi Fa',
    home: '↓2 · Sol',
    use: 'Blues, rock et R&B'
  },
  {
    position: '3e · Position mineure',
    key: 'Ré mineur',
    mode: 'Dorien',
    notes: 'Ré Mi Fa Sol La Si Do',
    home: '↓1, ↓4, ↓8 · Ré',
    use: 'Blues mineur et ambiances sombres'
  }
]

export const IMPROVISATION_HARMONICA_KEYS = [
  ['Do', 'Do', 'Sol', 'Ré mineur'],
  ['Sol', 'Sol', 'Ré', 'La mineur'],
  ['Ré', 'Ré', 'La', 'Mi mineur'],
  ['La', 'La', 'Mi', 'Si mineur'],
  ['Mi', 'Mi', 'Si', 'Fa♯ mineur'],
  ['Fa', 'Fa', 'Do', 'Sol mineur'],
  ['Si♭', 'Si♭', 'Fa', 'Do mineur'],
  ['Mi♭', 'Mi♭', 'Si♭', 'Fa mineur']
]

export const IMPROVISATION_PRINCIPLES = [
  { title: 'Choisis une maison', text: 'Une note d’arrivée donne un centre à ton solo. En blues en Sol avec un harmonica en Do, reviens souvent à ↓2.' },
  { title: 'Commence avec 3 notes', text: 'Une petite contrainte libère l’écoute. Trois notes bien placées valent mieux qu’une gamme jouée sans intention.' },
  { title: 'Laisse des silences', text: 'Le repos fait partie de la phrase. Alterne une idée courte et un silence avant d’ajouter une autre note.' },
  { title: 'Répète puis varie', text: 'Répète un motif deux ou trois fois, puis change seulement son rythme ou sa dernière note.' },
  { title: 'Écoute les accords', text: 'Repère I, IV et V dans la grille. Choisis une note de l’accord ou reviens à ta note maison.' },
  { title: 'Enregistre une minute', text: 'Écoute-toi sans chercher la perfection. Retiens une réussite et un seul point à améliorer.' }
]

export const IMPROVISATION_EXERCISES: ImproExercise[] = [
  {
    id: 'impro-maison',
    title: 'Trouve ta note maison',
    duration: '5 min',
    tonality: 'Sol · harmonica en Do',
    position: '2e position',
    objective: 'Faire de ↓2 (Sol) un point d’arrivée naturel.',
    steps: [
      'Ouvre le blues en Sol à 60 BPM avec « Voir avec le backing track » dans cet exercice.',
      'Joue ↓2 au début et à la fin de chaque phrase.',
      'Entre les deux, utilise seulement ↑3, ↓1 ou ↓4, puis reviens à ↓2.'
    ]
  },
  {
    id: 'impro-trois-notes',
    title: 'Trois notes et des silences',
    duration: '5 min',
    tonality: 'Sol · harmonica en Do',
    position: '2e position',
    objective: 'Créer une phrase avec Sol, Si et Ré, sans remplir chaque temps.',
    steps: [
      'Choisis ↓2 (Sol), ↓3 (Si) et ↓1 (Ré).',
      'Joue pendant 30 secondes, puis laisse 30 secondes de silence.',
      'Recommence en changeant uniquement le rythme et la place des silences.'
    ]
  },
  {
    id: 'impro-motif',
    title: 'Répète, puis varie ton motif',
    duration: '6 min',
    tonality: 'Sol · harmonica en Do',
    position: '2e position',
    objective: 'Transformer une petite idée en solo cohérent.',
    steps: [
      'Invente un motif de quatre notes maximum.',
      'Répète-le trois fois à l’identique sur le backing track.',
      'À la quatrième répétition, change seulement le rythme ou la dernière note.'
    ]
  },
  {
    id: 'impro-accords',
    title: 'Suis les accords I–IV–V',
    duration: '8 min',
    tonality: 'Blues en Sol · harmonica en Do',
    position: '2e position',
    objective: 'Relier tes notes aux accords de la grille de 12 mesures.',
    steps: [
      'Sur I (Sol), vise ↓2 (Sol) ou ↓3 (Si).',
      'Sur IV (Do), vise ↑4 (Do) ou ↑5 (Mi).',
      'Sur V (Ré), vise ↓4 ou ↓1 (Ré), puis reviens à ↓2 sur le I suivant.'
    ]
  },
  {
    id: 'impro-blue-note',
    title: 'Une blue note qui retourne à la maison',
    duration: '6 min',
    tonality: 'Sol · harmonica en Do',
    position: '2e position',
    objective: 'Utiliser un bend comme tension, puis le résoudre.',
    steps: [
      'Joue ↓2, descends de deux demi-tons vers ↓2♭♭ (Sol → Fa) sans forcer, puis reviens à ↓2.',
      'Essaie ↓3♭ et résous vers ↓3 ou ↓2.',
      'Place seulement deux bends dans ton solo d’une minute.'
    ]
  },
  {
    id: 'impro-solo-minute',
    title: 'Ton solo d’une minute',
    duration: '10 min',
    tonality: 'Blues en Sol · 60 à 80 BPM',
    position: '2e position',
    objective: 'Rassembler note maison, motif, silence et blue note.',
    steps: [
      'Choisis quatre notes maximum et ouvre une grille de 12 mesures avec le lecteur intégré.',
      'Joue un solo d’une minute avec au moins trois silences.',
      'Si possible, enregistre-toi et note une réussite et un point à améliorer.'
    ]
  }
]
