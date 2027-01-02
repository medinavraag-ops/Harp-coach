import type { Direction, Song, Tab, TabNote } from '../types'

type Tie = TabNote['tie']

function note(hole: number, direction: Direction, beats = 1, tie?: Tie): TabNote {
  return { h: hole, d: direction, ...(beats > 1 ? { beats } : {}), ...(tie ? { tie } : {}) }
}

const blow = (hole: number, beats = 1, tie?: Tie) => note(hole, 'b', beats, tie)
const draw = (hole: number, beats = 1, tie?: Tie) => note(hole, 'd', beats, tie)

export const BLOWIN_MEASURES: TabNote[][] = [
  [blow(6, 2), blow(6), blow(6)],
  [draw(6, 2), blow(6), draw(5)],
  [blow(6, 2), blow(5), draw(4)],
  [blow(4, 3), blow(5)],
  [blow(6, 3), blow(6)],
  [draw(6, 2), blow(6), draw(5)],
  [blow(6, 4, 'start')],
  [blow(6, 2, 'stop'), blow(5), draw(5)],
  [blow(6, 2), blow(6), blow(6)],
  [draw(6, 2), blow(6), draw(5)],
  [blow(6, 2), blow(5), draw(4)],
  [blow(4, 3), blow(5)],
  [blow(6, 2), blow(6), blow(5)],
  [draw(5, 2), draw(5), blow(5)],
  [draw(4, 4, 'start')],
  [draw(4, 2, 'stop'), blow(5), draw(5)],
  [blow(6, 2), blow(6), blow(6)],
  [draw(6, 2), blow(6), draw(5)],
  [blow(6, 2), blow(5), draw(4)],
  [blow(4, 3), blow(5)],
  [blow(6, 3), blow(6)],
  [draw(6, 2), blow(6), draw(5)],
  [blow(6, 4, 'start')],
  [blow(6, 3, 'stop'), blow(5)]
]

export const BLOWIN_CHORDS = [
  'C', 'F', 'C', 'C',
  'C', 'F', 'C', 'C',
  'C', 'F', 'C', 'C',
  'C', 'F', 'G', 'G',
  'C', 'F', 'C', 'C',
  'C', 'F', 'C', 'C'
]

function measuresTab(start: number, label: string, hint: string): Tab {
  return {
    label,
    section: 'Page fournie',
    hint,
    notes: BLOWIN_MEASURES.slice(start, start + 4).flatMap(measure => [...measure, { sep: true }])
  }
}

export const BLOWIN_TABS: Tab[] = [
  measuresTab(0, 'Mesures 1–4', 'Accords : Do | Fa | Do | Do. Durées relevées sur la page fournie.'),
  measuresTab(4, 'Mesures 5–8', 'Accords : Do | Fa | Do | Do. ‿ entre les mesures 7 et 8 : ne réattaque pas le Sol.'),
  measuresTab(8, 'Mesures 9–12', 'Accords : Do | Fa | Do | Do. Reprise des mesures 1–4.'),
  measuresTab(12, 'Mesures 13–16', 'Accords : Do | Fa | Sol | Sol. ‿ entre les mesures 15 et 16 : ne réattaque pas le Ré.'),
  measuresTab(16, 'Mesures 17–20', 'Accords : Do | Fa | Do | Do. Reprise des mesures 1–4.'),
  measuresTab(20, 'Mesures 21–24', 'Accords : Do | Fa | Do | Do. ‿ entre les mesures 23 et 24 : ne réattaque pas le Sol.')
]

export const BLOWIN_SONG_CORRECTION: Partial<Song> = {
  timeSignature: 4,
  meter: '4/4',
  suggestedBpm: 140,
  bpmRange: [50, 140],
  tempoInfo: 'Partition fournie : ♩ = 140 en 4/4. Pour apprendre, commence plus lentement puis rapproche-toi progressivement de 140.',
  desc: 'Les 24 mesures de la page fournie sont alignées en six groupes de quatre dans la V2, avec les durées, les barres de mesure et les liaisons. Jeu en Do, trous 4 à 6, sans bend.',
  tips: 'Le signe ‿ indique une liaison : poursuis le son sans réattaquer la note. Travaille un groupe de quatre mesures à la fois avant d’enchaîner.',
  masteryLevels: [
    'Lis les trous, les durées et les liaisons de la partition',
    'Joue les mesures 1–4 lentement',
    'Enchaîne les mesures 1–8 avec les liaisons',
    'Joue les 24 mesures fluides à 140 BPM',
    'Joue de mémoire en respectant les durées'
  ],
  tabs: BLOWIN_TABS,
  scoreMeasures: BLOWIN_MEASURES,
  scoreChords: BLOWIN_CHORDS
}
