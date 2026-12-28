import { BluesGrid } from './BluesGrid'
import { Metronome } from './Metronome'

const holes = Array.from({ length: 10 }, (_, index) => index + 1)
const blowNotes = ['Do', 'Mi', 'Sol', 'Do', 'Mi', 'Sol', 'Do', 'Mi', 'Sol', 'Do']
const drawNotes = ['Ré', 'Sol', 'Si', 'Ré', 'Fa', 'La', 'Si', 'Ré', 'Fa', 'La']

export function ToolsView() {
  return (
    <div className="view">
      <div className="view-header"><div><span className="eyebrow">Ta boîte à outils</span><h2>Pratiquer</h2><p>Des repères simples à utiliser pendant ta session.</p></div></div>
      <div className="tools-grid">
        <Metronome />
        <section className="tool-card">
          <div className="section-heading"><div><span className="eyebrow">harmonica en Do</span><h3>Repères des notes</h3></div><span className="tool-icon" aria-hidden="true">🎵</span></div>
          <p>Configuration Richter standard. Souffler et aspirer produisent des notes différentes.</p>
          <div className="harmonica-map" role="table" aria-label="Notes de l’harmonica en Do">
            <div className="harmonica-row header" role="row"><span role="columnheader">Trou</span>{holes.map(hole => <strong key={hole} role="columnheader">{hole}</strong>)}</div>
            <div className="harmonica-row blow" role="row"><span role="rowheader">Souffler ↑</span>{blowNotes.map((note, index) => <span key={index} role="cell">{note}</span>)}</div>
            <div className="harmonica-row draw" role="row"><span role="rowheader">Aspirer ↓</span>{drawNotes.map((note, index) => <span key={index} role="cell">{note}</span>)}</div>
          </div>
          <p className="info-note">Commence par isoler une note avec la méthode pucker, sans serrer l’harmonica.</p>
        </section>
      </div>
      <section className="tool-card blues-card">
        <div className="section-heading"><div><span className="eyebrow">Structure essentielle</span><h3>Blues en 12 mesures</h3></div><span className="tag">3 lignes × 4 colonnes</span></div>
        <BluesGrid />
      </section>
      <section className="practice-tips">
        <article><span aria-hidden="true">1</span><div><strong>Lent d’abord</strong><p>Joue lentement et régulièrement avant d’augmenter le tempo.</p></div></article>
        <article><span aria-hidden="true">2</span><div><strong>Respire sans forcer</strong><p>Un son détendu est plus juste qu’un son obtenu en poussant fort.</p></div></article>
        <article><span aria-hidden="true">3</span><div><strong>Termine par le plaisir</strong><p>Joue un morceau que tu aimes, même simplement.</p></div></article>
      </section>
    </div>
  )
}
