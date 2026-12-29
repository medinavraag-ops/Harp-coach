import type { LexiconTerm } from '../types'

export interface GlossaryMatch {
  start: number
  end: number
  term: LexiconTerm
}

interface GlossaryCandidate {
  form: string
  term: LexiconTerm
}

interface NormalizedText {
  value: string
  starts: number[]
  ends: number[]
}

export function foldGlossaryText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr')
}

function normalizeWithOrigins(value: string): NormalizedText {
  let normalized = ''
  const starts: number[] = []
  const ends: number[] = []
  for (let index = 0; index < value.length; index += 1) {
    const folded = foldGlossaryText(value[index])
    for (let offset = 0; offset < folded.length; offset += 1) {
      normalized += folded[offset]
      starts.push(index)
      ends.push(index + 1)
    }
  }
  return { value: normalized, starts, ends }
}

function candidatesFor(terms: LexiconTerm[]): GlossaryCandidate[] {
  const candidates: GlossaryCandidate[] = []
  const seen = new Set<string>()

  for (const term of terms) {
    const forms = new Set<string>()
    const add = (value: string | undefined) => {
      const form = value?.trim()
      if (form) forms.add(form)
    }

    add(term.word)
    term.aliases?.forEach(add)
    const parts = term.word.split('/').map(part => part.trim())
    if (parts.length > 1) parts.forEach(add)
    add(term.word.match(/\(([^)]+)\)/)?.[1])
    add(term.word.replace(/\s*\([^)]*\)/g, ''))
    add(term.word.replace(/^(?:le|la|les)\s+/i, ''))

    for (const form of [...forms]) {
      if (!/[sxz]$/i.test(form)) add(`${form}s`)
    }

    for (const form of forms) {
      const folded = foldGlossaryText(form)
      if (!folded || seen.has(folded)) continue
      seen.add(folded)
      candidates.push({ form, term })
    }
  }

  return candidates.sort((a, b) => foldGlossaryText(b.form).length - foldGlossaryText(a.form).length)
}

function isWordCharacter(value: string | undefined): boolean {
  return value ? /[\p{L}\p{N}]/u.test(value) : false
}

export function findGlossaryMatches(text: string, terms: LexiconTerm[]): GlossaryMatch[] {
  if (!text || terms.length === 0) return []
  const normalized = normalizeWithOrigins(text)
  const matches: GlossaryMatch[] = []

  for (const candidate of candidatesFor(terms)) {
    const needle = foldGlossaryText(candidate.form)
    let from = 0
    while (from < normalized.value.length) {
      const index = normalized.value.indexOf(needle, from)
      if (index === -1) break
      const end = index + needle.length
      const before = normalized.value[index - 1]
      const after = normalized.value[end]
      if (!isWordCharacter(before) && !isWordCharacter(after)) {
        const start = normalized.starts[index]
        const originalEnd = normalized.ends[end - 1]
        if (start !== undefined && originalEnd !== undefined) {
          matches.push({ start, end: originalEnd, term: candidate.term })
        }
      }
      from = index + 1
    }
  }

  matches.sort((a, b) => a.start - b.start || b.end - a.end || a.term.word.localeCompare(b.term.word, 'fr'))
  const selected: GlossaryMatch[] = []
  let cursor = 0
  for (const match of matches) {
    if (match.start < cursor) continue
    selected.push(match)
    cursor = match.end
  }
  return selected
}
