import { POSITION_KEYS, type PositionKey } from '../data/positionContent'
import { POSITION_QUESTIONS, type PositionQuestion } from './training'

function buildChoices(answer: string, values: string[], seed: number): string[] {
  const distractors = [...new Set(values.filter(value => value !== answer))]
  const raw = [
    answer,
    distractors[seed % distractors.length],
    distractors[(seed + 2) % distractors.length],
    distractors[(seed + 4) % distractors.length]
  ]
  const shift = seed % raw.length
  return [...raw.slice(shift), ...raw.slice(0, shift)]
}

const HOME_CONFIGS = [
  { key: 'first', position: '1re position', fingering: 'trou 4 soufflé', root: (row: PositionKey) => row.first },
  { key: 'second', position: '2e position', fingering: 'trou 2 aspiré', root: (row: PositionKey) => row.second },
  { key: 'third', position: '3e position', fingering: 'trous 1, 4 et 8 aspirés', root: (row: PositionKey) => row.third.replace(/ mineur$/, '') }
] as const

export const HOME_POSITION_QUESTIONS: PositionQuestion[] = POSITION_KEYS.flatMap((row, rowIndex) =>
  HOME_CONFIGS.map((config, configIndex) => {
    const answerFor = (item: PositionKey) => `${config.root(item)} · ${config.fingering}`
    const answer = answerFor(row)
    return {
      id: `${row.harmonica}-home-${config.key}`,
      prompt: `Sur un harmonica en ${row.harmonica}, quelle note et quel doigté donnent la note maison en ${config.position} ?`,
      choices: buildChoices(answer, POSITION_KEYS.map(answerFor), rowIndex + configIndex),
      answer,
      explanation: `En ${config.position} sur un harmonica en ${row.harmonica}, la note maison est ${config.root(row)}. Doigté repère : ${config.fingering}.`
    }
  })
)

export const THEORY_POSITION_QUESTIONS: PositionQuestion[] = [...POSITION_QUESTIONS, ...HOME_POSITION_QUESTIONS]

export const CHORD_SPELLINGS: Record<string, string> = {
  'Do': 'Do–Mi–Sol',
  'Ré': 'Ré–Fa♯–La',
  'Mi♭': 'Mi♭–Sol–Si♭',
  'Mi': 'Mi–Sol♯–Si',
  'Fa': 'Fa–La–Do',
  'Fa♯': 'Fa♯–La♯–Do♯',
  'Sol': 'Sol–Si–Ré',
  'La': 'La–Do♯–Mi',
  'Si♭': 'Si♭–Ré–Fa',
  'Si': 'Si–Ré♯–Fa♯'
}

const CHORD_CONFIGS = [
  { degree: 'I', root: (row: PositionKey) => row.second },
  { degree: 'IV', root: (row: PositionKey) => row.first },
  { degree: 'V', root: (row: PositionKey) => row.third.replace(/ mineur$/, '') }
] as const

export const CHORD_QUESTIONS: PositionQuestion[] = POSITION_KEYS.flatMap((row, rowIndex) =>
  CHORD_CONFIGS.map((config, configIndex) => {
    const root = config.root(row)
    const answer = CHORD_SPELLINGS[root]
    if (!answer) throw new Error(`Accord absent pour ${root}`)
    return {
      id: `${row.harmonica}-chord-${config.degree}`,
      prompt: `En blues en ${row.second} sur un harmonica en ${row.harmonica}, quelles notes forment l’accord ${config.degree} (${root} majeur) ?`,
      choices: buildChoices(answer, Object.values(CHORD_SPELLINGS), rowIndex + configIndex),
      answer,
      explanation: `${config.degree} dans un blues en ${row.second} : ${root} majeur, composé de ${answer}. C’est l’accord théorique, pas seulement les notes naturelles disponibles sans bend.`
    }
  })
)
