import type { Direction, Tab, TabNote } from '../types'

export interface TabError {
  line: number
  token: string
  message: string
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

      let value = token.replace(/’/g, "'").replace(/″/g, "''").replace(/°/g, 'o').replace(/−/g, '-')
      let beats = 1
      const repeat = value.match(/x([1-9]\d*)$/)
      if (repeat) {
        beats = Number(repeat[1])
        value = value.replace(/x[1-9]\d*$/, '')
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

      let holes: number[] | undefined
      if (/^\d+$/.test(value)) {
        holes = value === '10' || value.length <= 2
          ? [Number(value)]
          : value.split('').map(Number)
      } else if (/^\d{1,2}(?:[,.-]\d{1,2})+$/.test(value)) {
        holes = value.split(/[,.-]/).map(Number)
      }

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
      if (beats > 1) note.beats = beats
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

export function formatNote(note: TabNote): string {
  if (note.sep) return '|'
  if (note.gliss) return '↝'
  const holes = Array.isArray(note.h) ? note.h.join('-') : String(note.h ?? '?')
  const prefix = note.d === 'd' || note.d === 'bd' || note.d === 'od' ? '−' : ''
  const suffix = note.d === 'bd' || note.d === 'bb'
    ? "'".repeat(note.b ?? 1)
    : note.d === 'ob' || note.d === 'od' ? 'o' : ''
  return `${prefix}${holes}${suffix}${note.beats && note.beats > 1 ? `×${note.beats}` : ''}`
}

export function noteToInput(note: TabNote): string {
  if (note.sep) return '|'
  if (note.gliss) return '~'
  const holes = Array.isArray(note.h) ? note.h.join(',') : String(note.h ?? '?')
  const prefix = note.d === 'd' || note.d === 'bd' || note.d === 'od' ? '-' : ''
  const suffix = note.d === 'bd' || note.d === 'bb'
    ? "'".repeat(note.b ?? 1)
    : note.d === 'ob' || note.d === 'od' ? 'o' : ''
  const beats = note.beats && note.beats > 1 ? `x${note.beats}` : ''
  return `${prefix}${holes}${suffix}${beats}`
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
  const holes = Array.isArray(note.h) ? note.h.join(', ') : note.h
  const directions: Record<Direction, string> = {
    b: 'souffler',
    d: 'aspirer',
    bd: 'bend aspiré',
    bb: 'bend soufflé',
    ob: 'overblow',
    od: 'overdraw'
  }
  return `${directions[note.d ?? 'b']} · trou ${holes}${note.b ? ` · ${note.b} demi-ton${note.b > 1 ? 's' : ''}` : ''}`
}
