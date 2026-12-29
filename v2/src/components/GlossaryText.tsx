import { useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { GLOSSARY_TERMS } from '../data'
import { findGlossaryMatches } from '../lib/glossary'
import type { LexiconTerm } from '../types'

interface GlossaryTermProps {
  term: LexiconTerm
  label: string
}

function GlossaryTerm({ term, label }: GlossaryTermProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <span
      className="glossary-term"
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation()
          close()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="glossary-term-button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label} : ${open ? 'masquer' : 'afficher'} la définition`}
        title={`${open ? 'Masquer' : 'Afficher'} la définition de ${term.word}`}
        onClick={() => setOpen(value => !value)}
      >
        {label}<span className="glossary-term-mark" aria-hidden="true">?</span>
      </button>
      {open && (
        <span className="glossary-definition" id={id} role="note" aria-live="polite">
          <strong>{term.word}</strong> — {term.def}
          <button type="button" className="glossary-definition-close" aria-label={`Fermer la définition de ${term.word}`} onClick={close}>×</button>
        </span>
      )}
    </span>
  )
}

interface GlossaryTextProps {
  text: string
  terms?: LexiconTerm[]
}

export function GlossaryText({ text, terms = GLOSSARY_TERMS }: GlossaryTextProps) {
  const matches = useMemo(() => findGlossaryMatches(text, terms), [text, terms])
  if (!text) return null
  const parts: ReactNode[] = []
  let cursor = 0

  for (const match of matches) {
    if (match.start > cursor) parts.push(text.slice(cursor, match.start))
    parts.push(
      <GlossaryTerm
        key={`${match.start}-${match.term.word}`}
        term={match.term}
        label={text.slice(match.start, match.end)}
      />
    )
    cursor = match.end
  }
  if (cursor < text.length) parts.push(text.slice(cursor))

  return <>{parts}</>
}
