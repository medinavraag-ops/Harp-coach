import { useMemo, useState } from 'react'
import { LEXICON } from '../data'
import { foldGlossaryText } from '../lib/glossary'

export function LexiconView() {
  const [query, setQuery] = useState('')
  const categories = useMemo(() => {
    const search = foldGlossaryText(query.trim())
    return LEXICON.map(category => ({
      ...category,
      terms: category.terms.filter(term => !search || foldGlossaryText(`${term.word} ${term.def} ${term.aliases?.join(' ') ?? ''}`).includes(search))
    })).filter(category => category.terms.length > 0)
  }, [query])
  const count = categories.reduce((sum, category) => sum + category.terms.length, 0)

  return (
    <div className="lexicon-view">
      <div className="filters">
        <label className="search-field">
          <span className="sr-only">Rechercher dans le lexique</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher : bend, staccato, tempo…" />
        </label>
        <span className="tag">{count} terme{count > 1 ? 's' : ''}</span>
      </div>
      <div className="lexicon-grid">
        {categories.map(category => (
          <section className="lexicon-category" key={category.cat} style={{ borderTopColor: category.color }}>
            <h3><span style={{ backgroundColor: category.color }} aria-hidden="true" />{category.cat}<small>{category.terms.length}</small></h3>
            <div className="lexicon-terms">
              {category.terms.map(term => (
                <details key={term.word}>
                  <summary><strong>{term.word}</strong><span aria-hidden="true">+</span></summary>
                  <p>{term.def}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
      {count === 0 && <p className="empty-state">Aucun terme ne correspond à cette recherche.</p>}
    </div>
  )
}
