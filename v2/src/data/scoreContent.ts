import type { Song, Tab, TabNote } from '../types'

interface TabGroup {
  label: string
  start: number
  end: number
  lyric?: string
  hint?: string
}

interface ScoreContent {
  meter: string
  measures: TabNote[][]
  offsets?: number[]
  chords: string[]
  sourceUrl: string
  sourceLabel: string
  license: string
  licenseUrl?: string
  tabGroups: TabGroup[]
  position?: string
  bends?: boolean
  desc?: string
  tempoInfo?: string
  tips?: string
}

const PITCHES: Record<string, TabNote> = {
  C4: { h: 1, d: 'b' },
  D4: { h: 1, d: 'd' },
  E4: { h: 2, d: 'b' },
  F4: { h: 2, d: 'bd', b: 2 },
  G4: { h: 3, d: 'b' },
  A4: { h: 3, d: 'bd', b: 2 },
  B4: { h: 3, d: 'd' },
  C5: { h: 4, d: 'b' },
  D5: { h: 4, d: 'd' },
  E5: { h: 5, d: 'b' },
  F5: { h: 5, d: 'd' },
  G5: { h: 6, d: 'b' },
  A5: { h: 6, d: 'd' },
  B5: { h: 7, d: 'd' },
  C6: { h: 7, d: 'b' },
  D6: { h: 8, d: 'd' },
  E6: { h: 8, d: 'b' },
  F6: { h: 9, d: 'd' },
  G6: { h: 9, d: 'b' },
  A6: { h: 10, d: 'd' }
}

function p(pitch: string, beats = 1, tie?: 'start' | 'stop'): TabNote {
  const note = PITCHES[pitch]
  if (!note) throw new Error(`Hauteur non mappée sur l’harmonica en Do : ${pitch}`)
  return { ...note, ...(beats !== 1 ? { beats } : {}), ...(tie ? { tie } : {}) }
}

function r(beats = 1): TabNote {
  return { rest: true, ...(beats !== 1 ? { beats } : {}) }
}

function cloneMeasures(measures: TabNote[][]): TabNote[][] {
  return measures.map(measure => measure.map(note => ({ ...note })))
}

function groups(labels: string[], sizes: number[], lyrics: Array<string | undefined> = []): TabGroup[] {
  let start = 0
  return labels.map((label, index) => {
    const end = start + sizes[index]
    const group = { label, start, end, ...(lyrics[index] ? { lyric: lyrics[index] } : {}) }
    start = end
    return group
  })
}

function makeTabs(content: ScoreContent): Tab[] {
  return content.tabGroups.map(group => {
    const notes: TabNote[] = []
    content.measures.slice(group.start, group.end).forEach((measure, index, measures) => {
      notes.push(...measure.map(note => ({ ...note })))
      if (index < measures.length - 1) notes.push({ sep: true })
    })
    return {
      label: group.label,
      notes,
      hint: group.hint ?? `Mesures ${group.start + 1}–${group.end}. Adaptation simplifiée alignée sur la partition.`,
      sourceUrl: content.sourceUrl,
      ...(group.lyric ? { lyric: group.lyric } : {})
    }
  })
}

const odeCore = [
  [p('E5'), p('E5'), p('F5'), p('G5')],
  [p('G5'), p('F5'), p('E5'), p('D5')],
  [p('C5'), p('C5'), p('D5'), p('E5')],
  [p('E5', 1.5), p('D5', 0.5), p('D5', 2)],
  [p('E5'), p('E5'), p('F5'), p('G5')],
  [p('G5'), p('F5'), p('E5'), p('D5')],
  [p('C5'), p('C5'), p('D5'), p('E5')],
  [p('D5', 1.5), p('C5', 0.5), p('C5', 2)],
  [p('D5'), p('D5'), p('E5'), p('C5')],
  [p('D5'), p('E5', 0.5), p('F5', 0.5), p('E5'), p('C5')],
  [p('D5'), p('E5', 0.5), p('F5', 0.5), p('E5'), p('D5')],
  [p('C5'), p('D5'), p('G4', 2)],
  [p('E5'), p('E5'), p('F5'), p('G5')],
  [p('G5'), p('F5'), p('E5'), p('D5')],
  [p('C5'), p('C5'), p('D5'), p('E5')],
  [p('D5', 1.5), p('C5', 0.5), p('C5', 2)]
]
const odeChords = ['C', 'C', 'C', 'G', 'C', 'C', 'C', 'G', 'G', 'C', 'G', 'G', 'C', 'C', 'C', 'C']

const saintsMeasures = [
  [p('C5', 0.5), p('E5', 0.5), p('F5'), r(2)],
  [r(), p('G5', 3)],
  [p('C5', 0.5), p('E5', 0.5), p('F5'), r(2)],
  [r(), p('G5', 3)],
  [p('C5', 0.5), p('E5', 0.5), p('F5'), p('G5'), p('E5')],
  [p('C5', 2), p('E5', 2)],
  [p('D5', 4)],
  [p('E5', 0.5), p('E5', 0.5), p('D5'), r(2)],
  [p('C5'), p('C5'), r(2)],
  [p('E5'), p('G5'), p('G5', 2)],
  [p('G5'), p('F5'), r(2)],
  [p('E5'), p('F5'), r(2)],
  [p('G5'), p('E5'), r(2)],
  [p('C5'), p('D5'), r(2)],
  [p('C5', 4)]
]

const susannaMeasures = [
  [p('C5'), p('D5'), p('E5'), p('G5')],
  [p('G5'), p('A5'), p('G5'), p('E5')],
  [p('C5'), p('D5'), p('E5'), p('E5')],
  [p('D5'), p('C5'), p('D5'), p('E5')],
  [p('G5'), p('A5'), p('G5'), p('E5')],
  [p('D5'), p('C5', 3)],
  [p('G5'), p('A5'), p('G5'), p('E5')],
  [p('G5'), p('A5'), p('G5'), p('E5')],
  [p('C5'), p('D5'), p('E5'), p('G5')],
  [p('E5'), p('D5'), p('C5', 2)]
]

const amazingMeasures = [
  [p('G4')],
  [p('C5'), p('E5'), p('C5')],
  [p('E5'), p('D5'), p('C5')],
  [p('A4'), p('G4'), p('G4')],
  [p('C5'), p('E5'), p('C5')],
  [p('E5'), p('D5'), p('G4')],
  [p('E5'), p('G4'), p('E5')],
  [p('C5'), p('E5'), p('D5')],
  [p('C5'), p('A4'), p('G4')],
  [p('C5'), p('E5'), p('C5')],
  [p('E5', 0.5), p('D5', 0.5), p('C5', 2)]
]

const risingSunMeasures = [
  [p('D5')],
  [p('D5', 0.5), p('E5', 0.5), p('F5'), p('A5')],
  [p('G5'), p('F5'), p('D5')],
  [p('D5', 0.5), p('E5', 0.5), p('F5'), p('A5')],
  [p('G5'), p('F5'), p('D5')],
  [p('A5'), p('C6'), p('A5')],
  [p('G5'), p('F5'), p('D5')],
  [p('D5', 0.5), p('E5', 0.5), p('F5'), p('A5')],
  [p('G5'), p('F5'), p('D5')],
  [p('D5', 3)]
]

const brotherMeasures = [
  [p('C5'), p('D5'), p('E5'), p('C5')],
  [p('C5'), p('D5'), p('E5'), p('C5')],
  [p('E5'), p('F5'), p('G5', 2)],
  [p('E5'), p('F5'), p('G5', 2)],
  [p('G5', 0.5), p('A5', 0.5), p('G5', 0.5), p('F5', 0.5), p('E5'), p('C5')],
  [p('G5', 0.5), p('A5', 0.5), p('G5', 0.5), p('F5', 0.5), p('E5'), p('C5')],
  [p('C5'), p('G4'), p('C5', 2)],
  [p('C5'), p('G4'), p('C5', 2)]
]

const maryMeasures = [
  [p('E5'), p('D5'), p('C5'), p('D5')],
  [p('E5'), p('E5'), p('E5', 2)],
  [p('D5'), p('D5'), p('D5', 2)],
  [p('E5'), p('G5'), p('G5', 2)],
  [p('E5'), p('D5'), p('C5'), p('D5')],
  [p('E5'), p('E5'), p('E5'), p('E5')],
  [p('D5'), p('D5'), p('E5'), p('D5')],
  [p('C5', 4)]
]

const goodNightMeasures = [
  [p('E5'), p('C5'), p('G4'), p('C5')],
  [p('E5'), p('C5'), p('D5'), p('D5')],
  [p('E5'), p('C5'), p('F5'), p('F5')],
  [p('F5'), p('E5'), p('C5', 2)],
  [p('E5'), p('D5'), p('C5'), p('D5')],
  [p('E5'), p('E5'), p('E5', 2)],
  [p('D5'), p('D5'), p('D5', 2)],
  [p('E5'), p('G5'), p('G5', 2)]
]

const michaelMeasures = [
  [p('C5'), p('E5')],
  [p('G5'), p('E5'), p('G5'), p('A5')],
  [p('G5', 2), p('E5'), p('G5')],
  [p('A5', 4)],
  [p('G5', 2), p('E5'), p('G5')],
  [p('G5'), p('E5'), p('F5'), p('E5')],
  [p('D5', 2), p('C5'), p('D5')],
  [p('E5', 2), p('D5', 2)],
  [p('C5', 2), r(2)]
]

const twinkleA = [
  [p('C5'), p('C5'), p('G5'), p('G5')],
  [p('A5'), p('A5'), p('G5', 2)],
  [p('F5'), p('F5'), p('E5'), p('E5')],
  [p('D5'), p('D5'), p('C5', 2)]
]
const twinkleB = [
  [p('G5'), p('G5'), p('F5'), p('F5')],
  [p('E5'), p('E5'), p('D5', 2)],
  [p('G5'), p('G5'), p('F5'), p('F5')],
  [p('E5'), p('E5'), p('D5', 2)]
]
const twinkleAChords = ['C', 'C', 'F', 'C']
const twinkleBChords = ['C', 'G', 'C', 'G']

export const SCORE_CONTENT: Record<string, ScoreContent> = {
  s2: {
    meter: '4/4',
    measures: [...odeCore, ...cloneMeasures(odeCore.slice(8))],
    chords: [...odeChords, ...odeChords.slice(8)],
    sourceUrl: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528',
    sourceLabel: 'Mutopia — Ode to Joy, Beethoven',
    license: 'Domaine public',
    tabGroups: groups(
      ['A — Thème principal', 'B — Réponse du thème', 'C — Phrase centrale', 'D — Retour du thème', 'E — Phrase centrale, reprise', 'F — Final'],
      [4, 4, 4, 4, 4, 4]
    ),
    tempoInfo: 'Mesure 4/4 d’après la source Mutopia ; adaptation en do majeur, sans bend.'
  },
  s3: {
    meter: '4/4',
    measures: saintsMeasures,
    chords: ['C', 'C', 'C', 'C', 'C', 'C', 'G', 'C', 'C', 'F', 'C', 'G', 'C', 'G', 'C'],
    sourceUrl: 'https://library.timelesstruths.org/music/When_the_Saints_Go_Marching_In/',
    sourceLabel: 'Timeless Truths — mélodie afro-américaine',
    license: 'Domaine public',
    tabGroups: groups(
      ['Phrase 1 - Oh when the saints', 'Phrase 2 - go marching in', 'Phrase 3 - Oh when the saints go marching in', 'Phrase 4 - Oh Lord I want to be in that number', 'Phrase 5 - when the saints go marching in'],
      [2, 2, 3, 4, 4],
      ['Oh when the saints', 'Go marching in', 'Oh when the saints go marching in', 'Oh Lord, I want to be in that number', 'When the saints go marching in']
    ),
    tempoInfo: 'Mesure 4/4. Les silences sont indiqués par 𝄽 et les durées sont simplifiées pour l’harmonica.'
  },
  s4: {
    meter: '4/4',
    measures: susannaMeasures,
    chords: ['C', 'C', 'C', 'C', 'F', 'C', 'F', 'F', 'C', 'C'],
    sourceUrl: 'https://archive.org/details/OhSusannaOriginal1848SheetMusic',
    sourceLabel: 'Internet Archive — partition originale de 1848',
    license: 'Public Domain Mark 1.0',
    tabGroups: groups(
      ['Couplet  -  Oh I come from Alabama', 'Refrain  -  Oh! Susanna'],
      [6, 4],
      ['Oh, I come from Alabama\nWith my banjo on my knee', 'Oh, Susanna\nOh, don’t you cry for me']
    ),
    tempoInfo: 'Mesure 4/4 simplifiée d’après la partition originale de 1848.'
  },
  s8: {
    meter: '3/4',
    measures: amazingMeasures,
    offsets: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'F', 'C', 'G', 'C', 'F', 'C', 'G', 'C'],
    sourceUrl: 'https://library.timelesstruths.org/library/music/A/Amazing_Grace/Amazing_Grace.pdf',
    sourceLabel: 'Timeless Truths — New Britain, 1829',
    license: 'Domaine public',
    tabGroups: groups(
      ['Phrase 1 - A-ma-zing grace', 'Phrase 2 - how sweet the sound', 'Phrase 3 - that saved a wretch like me', 'Phrase 4 - I once was lost'],
      [3, 3, 3, 2],
      ['Amazing grace', 'How sweet the sound', 'That saved a wretch like me', 'I once was lost, but now am found\nWas blind, but now I see']
    ),
    bends: true,
    desc: 'Hymne traditionnel New Britain (1829), adapté en do majeur. Version simplifiée en 3/4 avec anacrus ; le La grave se joue 3 aspiré bendé de deux demi-tons.',
    tempoInfo: 'Mesure 3/4 avec anacrus d’un temps. Les durées sont simplifiées pour l’harmonica.',
    tips: 'Le 3 aspiré bendé de deux demi-tons donne La. Tiens les notes finales et travaille chaque phrase sans précipiter.'
  },
  s10: {
    meter: '6/8',
    measures: risingSunMeasures,
    offsets: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    chords: ['Dm', 'Dm', 'F', 'G', 'Dm', 'F', 'C', 'A', 'Dm', 'Dm'],
    sourceUrl: 'https://www.loc.gov/item/afc9999005.20269',
    sourceLabel: 'Library of Congress — source traditionnelle',
    license: 'Mélodie traditionnelle du domaine public ; arrangement des Animals exclu',
    tabGroups: groups(
      ['Phrase 1', 'Phrase 2 - monte vers les aigus', 'Phrase 3', 'Phrase 4', 'Phrase 5 - conclusion'],
      [2, 2, 2, 2, 2],
      ['There is a house in New Orleans', 'They call the Rising Sun', 'And it’s been the ruin of many a poor boy', 'And God, I know I’m one', undefined]
    ),
    position: '3e',
    bends: false,
    desc: 'Mélodie traditionnelle en ré mineur, adaptation simplifiée et originale en 6/8 pour harmonica en Do en 3e position. L’arrangement des Animals (1964) n’est pas reproduit.',
    tempoInfo: 'Mesure 6/8 : six croches par mesure, souvent ressenties en deux groupes de trois. Anacrus d’un temps ; arrangement traditionnel simplifié en 3e position.',
    tips: 'Commence sur le Ré du 4 aspiré. Travaille les groupes de trois croches sans reproduire l’arpége de guitare des Animals.'
  },
  s14: {
    meter: '4/4',
    measures: brotherMeasures,
    chords: ['C', 'C', 'C', 'G', 'C', 'G', 'C', 'C'],
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fr%C3%A8re_Jacques.png',
    sourceLabel: 'Wikimedia Commons — Frère Jacques, gravure de Blahedo',
    license: 'Adaptation CC BY-SA 2.5 ; mélodie du domaine public',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5/',
    tabGroups: groups(
      ['Frère Jacques (×2)', 'Dormez-vous (×2)', 'Sonnez les matines (×2)', 'Din, dan, don (×2)'],
      [2, 2, 2, 2]
    )
  },
  s15: {
    meter: '4/4',
    measures: maryMeasures,
    chords: ['C', 'C', 'G', 'C', 'C', 'C', 'G', 'C'],
    sourceUrl: 'https://www.loc.gov/item/2016766456/',
    sourceLabel: 'Library of Congress — partition de 1894',
    license: 'Collection en domaine public',
    tabGroups: groups(
      ['Mary Had a Little Lamb — première partie', 'Mary Had a Little Lamb — seconde partie'],
      [4, 4]
    )
  },
  s16: {
    meter: '4/4',
    measures: goodNightMeasures,
    chords: ['C', 'C', 'F', 'C', 'C', 'G', 'G', 'C'],
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:38_Good-Night,_Ladies.png',
    sourceLabel: 'Wikimedia Commons — Good-Night, Ladies',
    license: 'Domaine public ; incipit Hymnary 31513 12231 44431',
    tabGroups: groups(
      ['Phrase 1 — adaptation simplifiée', 'Phrase 2 — adaptation simplifiée'],
      [4, 4]
    ),
    tempoInfo: 'Mesure 4/4 confirmée par la partition ancienne ; adaptation simplifiée en do majeur.'
  },
  s17: {
    meter: '4/4',
    measures: michaelMeasures,
    offsets: [2, 0, 0, 0, 0, 0, 0, 0, 0],
    chords: ['C', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C'],
    sourceUrl: 'https://www.free-scores.com/sheetmusic?p=aWFD72SXLU',
    sourceLabel: 'Free-scores — Michael, Row the Boat Ashore',
    license: 'Domaine public',
    tabGroups: groups(
      ['Phrase 1 — adaptation simplifiée', 'Phrase 2 — adaptation simplifiée'],
      [5, 4]
    ),
    tempoInfo: 'Mesure 4/4 avec anacrus de deux temps ; adaptation simplifiée du spirituel traditionnel.'
  },
  s18: {
    meter: '4/4',
    measures: [...twinkleA, ...twinkleB, ...cloneMeasures(twinkleA)],
    chords: [...twinkleAChords, ...twinkleBChords, ...twinkleAChords],
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Twinkle_Twinkle_Sheet_Music.png',
    sourceLabel: 'Wikimedia Commons — Twinkle Twinkle Little Star',
    license: 'Domaine public',
    tabGroups: [
      { label: '1 — Thème A', start: 0, end: 4, hint: 'Adaptation simplifiée en Do, sans paroles. Puis enchaîne les thèmes 1–2–1.' },
      { label: '2 — Thème B', start: 4, end: 8, hint: 'Contraste avant de revenir au thème A. Enchaîne les phrases 1–2–1.' }
    ]
  }
}

export const SCORE_SONG_IDS = Object.keys(SCORE_CONTENT)

export function applyScoreContent(songs: Song[]): Song[] {
  return songs.map(song => {
    const content = SCORE_CONTENT[song.id]
    if (!content) return song
    return {
      ...song,
      meter: content.meter,
      timeSignature: Number(content.meter.split('/')[0]),
      tabs: makeTabs(content),
      scoreMeasures: cloneMeasures(content.measures),
      ...(content.offsets ? { scoreMeasureOffsets: [...content.offsets] } : {}),
      scoreChords: [...content.chords],
      scoreSourceUrl: content.sourceUrl,
      scoreSourceLabel: content.sourceLabel,
      scoreLicense: content.license,
      ...(content.licenseUrl ? { scoreLicenseUrl: content.licenseUrl } : {}),
      ...(content.position ? { position: content.position } : {}),
      ...(content.bends !== undefined ? { bends: content.bends } : {}),
      ...(content.desc ? { desc: content.desc } : {}),
      ...(content.tempoInfo ? { tempoInfo: content.tempoInfo } : {}),
      ...(content.tips ? { tips: content.tips } : {})
    }
  })
}
