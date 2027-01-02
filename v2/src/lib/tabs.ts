import type { Direction, Tab, TabNote } from '../types'

export interface TabError {
  line: number
  token: string
  message: string
}

export type NoteTone = 'separator' | 'gliss' | 'blow' | 'draw' | 'bend-draw' | 'bend-blow' | 'overblow' | 'overdraw'

const superscriptDigits: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹'
}

const normalDigits: Record<string, string> = Object.fromEntries(
  Object.entries(superscriptDigits).map(([digit, superscript]) => [superscript, digit])
)

export function toSuperscript(value: number): string {
  return String(value).split('').map(digit => superscriptDigits[digit] ?? digit).join('')
}

export function fromSuperscript(value: string): number {
  const digits = [...value].map(character => normalDigits[character] ?? '').join('')
  return Number(digits) || 1
}

export function formatHoles(holes: number | number[] | undefined): string {
  if (!Array.isArray(holes)) return String(holes ?? '?')
  if (holes.length === 0) return '?'
  const consecutive = holes.length > 1 && holes.every((hole, index) => index === 0 || hole === holes[index - 1] + 1)
  return consecutive ? `${holes[0]}-${holes[holes.length - 1]}` : holes.join('-')
}

export function noteTone(note: TabNote): NoteTone {
  if (note.sep || note.rest) return 'separator'
  if (note.gliss) return 'gliss'
  if (note.d === 'd') return 'draw'
  if (note.d === 'bd') return 'bend-draw'
  if (note.d === 'bb') return 'bend-blow'
  if (note.d === 'ob') return 'overblow'
  if (note.d === 'od') return 'overdraw'
  return 'blow'
}

function parseHoles(value: string): number[] | undefined {
  if (/^\d+$/.test(value)) {
    return value === '10' || value.length <= 2
      ? [Number(value)]
      : value.split('').map(Number)
  }

  const range = value.match(/^(\d{1,2})-(\d{1,2})$/)
  if (range) {
    const start = Number(range[1])
    const end = Number(range[2])
    if (start < end && start >= 1 && end <= 10) {
      return Array.from({ length: end - start + 1 }, (_, index) => start + index)
    }
  }

  if (/^\d{1,2}(?:[,.-]\d{1,2})+$/.test(value)) {
    return value.split(/[,.-]/).map(Number)
  }
  return undefined
}

export function parseTab(text: string, lyricText = ''): { tabs: Tab[]; errors: TabError[] } {
  const lines = text.split('\n')
    .map((content, index) => ({ content, index }))
    .filter(line => line.content.trim())
  const lyricLines = lyricText.split('\n')
  const errors: TabError[] = []

  const tabs = lines.map((line, index) => {
    const notes: TabNote[] = []
    for (const token of line.content.trim().split(/\s+/)) {
      if (token === '|') {
        notes.push({ sep: true })
        continue
      }
      if (token === '~') {
        notes.push({ gliss: true })
        continue
      }
      const rest = token.match(/^(?:r|𝄽)(x\d+(?:\.\d+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|ᵉ|¹˙)?$/)
      if (rest) {
        const suffix = rest[1] ?? ''
        const beats = suffix === 'ᵉ' ? 0.5 : suffix === '¹˙' ? 1.5 : suffix.startsWith('x') ? Number(suffix.slice(1)) : suffix ? fromSuperscript(suffix) : 1
        notes.push({ rest: true, ...(beats !== 1 ? { beats } : {}) })
        continue
      }

      let value = token
        .replace(/↑/g, '+')
        .replace(/↓/g, '-')
        .replace(/♭/g, "'")
        .replace(/’/g, "'")
        .replace(/″/g, "''")
        .replace(/°/g, 'o')
        .replace(/−/g, '-')

      let tie: TabNote['tie']
      if (value.startsWith('‿')) {
        tie = 'stop'
        value = value.slice(1)
      }
      if (value.endsWith('‿')) {
        tie = 'start'
        value = value.slice(0, -1)
      }

      let beats = 1
      const superscript = value.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/)
      if (value.endsWith('ᵉ')) {
        beats = 0.5
        value = value.slice(0, -1)
      } else if (value.endsWith('¹˙')) {
        beats = 1.5
        value = value.slice(0, -2)
      } else if (superscript) {
        beats = fromSuperscript(superscript[0])
        value = value.slice(0, -superscript[0].length)
      } else {
        const repeat = value.match(/x(\d+(?:\.\d+)?)$/)
        if (repeat) {
          beats = Number(repeat[1])
          value = value.replace(/x\d+(?:\.\d+)?$/, '')
        }
      }

      let draw = false
      if (value.startsWith('-')) {
        draw = true
        value = value.slice(1)
      } else if (value.startsWith('+')) {
        value = value.slice(1)
      }

      const over = /o$/i.test(value)
      if (over) value = value.slice(0, -1)
      const bend = (value.match(/'/g) || []).length
      value = value.replace(/'/g, '')

      const holes = parseHoles(value)
      if (!holes || holes.some(hole => !Number.isInteger(hole) || hole < 1 || hole > 10)) {
        errors.push({ line: line.index + 1, token, message: `Note invalide : ${token}` })
        continue
      }

      const note: TabNote = { h: holes.length === 1 ? holes[0] : holes }
      let direction: Direction
      if (over) direction = draw ? 'od' : 'ob'
      else if (bend > 0) {
        direction = draw ? 'bd' : 'bb'
        note.b = bend
      } else direction = draw ? 'd' : 'b'
      note.d = direction
      if (beats !== 1) note.beats = beats
      if (tie) note.tie = tie
      notes.push(note)
    }

    const lyric = (lyricLines[line.index] || '').trim()
    return {
      label: lines.length > 1 ? `Phrase ${index + 1}` : 'Tablature',
      notes,
      ...(lyric ? { lyric } : {})
    }
  }).filter(tab => tab.notes.length > 0)

  return { tabs, errors }
}

function displayDuration(beats: number | undefined): string {
  if (!beats || beats === 1) return ''
  if (beats === 0.5) return 'ᵉ'
  if (beats === 1.5) return '¹˙'
  return toSuperscript(beats)
}

function inputDuration(beats: number | undefined): string {
  return beats && beats !== 1 ? `x${beats}` : ''
}

export function formatNote(note: TabNote): string {
  if (note.sep) return '|'
  if (note.gliss) return '↝'
  if (note.rest) return `𝄽${displayDuration(note.beats)}`
  const arrow = note.d === 'd' || note.d === 'bd' || note.d === 'od' ? '↓' : '↑'
  const technique = note.d === 'bd' || note.d === 'bb'
    ? '♭'.repeat(note.b ?? 1)
    : note.d === 'ob' || note.d === 'od' ? '°' : ''
  const formatted = `${arrow}${formatHoles(note.h)}${technique}${displayDuration(note.beats)}`
  if (note.tie === 'start') return `${formatted}‿`
  if (note.tie === 'stop') return `‿${formatted}`
  return formatted
}

export function noteToInput(note: TabNote): string {
  if (note.sep) return '|'
  if (note.gliss) return '~'
  if (note.rest) return `r${inputDuration(note.beats)}`
  const holes = Array.isArray(note.h) ? note.h.join(',') : String(note.h ?? '?')
  const prefix = note.d === 'd' || note.d === 'bd' || note.d === 'od' ? '-' : ''
  const suffix = note.d === 'bd' || note.d === 'bb'
    ? "'".repeat(note.b ?? 1)
    : note.d === 'ob' || note.d === 'od' ? 'o' : ''
  const input = `${prefix}${holes}${suffix}${inputDuration(note.beats)}`
  if (note.tie === 'start') return `${input}‿`
  if (note.tie === 'stop') return `‿${input}`
  return input
}

export function tabsToText(tabs: Tab[]): string {
  return tabs.map(tab => tab.notes.map(noteToInput).join(' ')).join('\n')
}

export function tabsToLyrics(tabs: Tab[]): string {
  return tabs.map(tab => tab.lyric ?? '').join('\n')
}

export function mergeTabs(original: Tab[], parsed: Tab[]): Tab[] {
  return parsed.map((tab, index) => ({
    ...original[index],
    ...tab,
    label: original[index]?.label ?? tab.label,
    lyric: tab.lyric
  }))
}

export function noteDescription(note: TabNote): string {
  if (note.sep) return 'Barre de mesure'
  if (note.gliss) return 'Glissé'
  if (note.rest) return `Silence${note.beats && note.beats !== 1 ? ` · ${note.beats} temps` : ''}`
  const holes = Array.isArray(note.h) ? note.h.join(', ') : note.h
  const directions: Record<Direction, string> = {
    b: 'souffler',
    d: 'aspirer',
    bd: 'bend aspiré',
    bb: 'bend soufflé',
    ob: 'overblow',
    od: 'overdraw'
  }
  const chord = Array.isArray(note.h) && note.h.length > 1 ? 'accord · ' : ''
  const bend = note.b ? ` · ${note.b} demi-ton${note.b > 1 ? 's' : ''}` : ''
  const beats = note.beats && note.beats !== 1 ? ` · ${note.beats} temps` : ''
  const tie = note.tie === 'start' ? ' · liée à la note suivante' : note.tie === 'stop' ? ' · liée à la note précédente' : ''
  return `${directions[note.d ?? 'b']} · ${chord}trou ${holes}${bend}${beats}${tie}`
}
