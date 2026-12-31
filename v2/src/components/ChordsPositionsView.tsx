const chords = [
  {
    degree: 'I',
    name: 'Sol',
    holes: [1, 2, 3],
    direction: 'd',
    root: 2,
    role: 'Accord maison',
    description: 'Stable, posé, résolu. C’est l’accord vers lequel les phrases reviennent.'
  },
  {
    degree: 'IV',
    name: 'Do',
    holes: [3, 4, 5],
    direction: 'b',
    root: 4,
    role: 'Accord du milieu',
    description: 'On s’éloigne doucement de la maison, sans tension excessive.'
  },
  {
    degree: 'V',
    name: 'Ré mineur (substitut du V)',
    holes: [4, 5, 6],
    direction: 'd',
    root: 4,
    role: 'Accord de tension',
    description: 'Ré–Fa–La. Ce voicing naturel sert de substitut débutant au V ; le vrai Ré majeur demande notamment Fa♯, absent des notes naturelles.'
  }
]

const positions = [
  {
    num: '1re',
    name: 'Straight harp',
    mapping: 'Harmonica en Do → jouer en Do',
    home: 'Trou 4 soufflé',
    chord: 'Souffler les trous 1 à 4',
    sound: 'Mélodieux, lumineux, folk',
    genres: 'Folk, country, chansons populaires, hymnes',
    tip: 'Les phrases finissent souvent sur le trou 4 soufflé. Tu joues dans la tonalité de l’harmonica.'
  },
  {
    num: '2e',
    name: 'Cross harp',
    mapping: 'Harmonica en Do → jouer en Sol',
    home: 'Trou 2 aspiré',
    chord: 'Aspirer les trous 1 à 3',
    sound: 'Blues, tension naturelle, expressif',
    genres: 'Blues, rock, R&B, country blues',
    tip: 'Le 2 aspiré donne le Sol, ta note maison. Bende-le vers Fa pour jouer une blue note.'
  },
  {
    num: '3e',
    name: 'Position mineure',
    mapping: 'Harmonica en Do → jouer en Ré mineur',
    home: 'Trous 1, 4 et 8 aspirés · Ré',
    chord: 'Aspirer les trous 4 à 6',
    sound: 'Mineur, mélancolique, sombre',
    genres: 'Blues mineur, soul, gospel mineur',
    tip: 'À choisir lorsque le morceau sonne mineur ou triste. Les phrases peuvent reposer sur le Draw 4.'
  }
]

const keys = [
  ['Do', 'Do', 'Sol', 'Ré mineur'],
  ['Sol', 'Sol', 'Ré', 'La mineur'],
  ['Ré', 'Ré', 'La', 'Mi mineur'],
  ['La', 'La', 'Mi', 'Si mineur'],
  ['Mi', 'Mi', 'Si', 'Fa♯ mineur'],
  ['Fa', 'Fa', 'Do', 'Sol mineur'],
  ['Si♭', 'Si♭', 'Fa', 'Do mineur'],
  ['Mi♭', 'Mi♭', 'Si♭', 'Fa mineur']
]

export function ChordsPositionsView() {
  return (
    <div className="theory-view">
      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Harmonica en Do · 2e position</span><h3>Les 3 accords du blues</h3></div><span className="tool-icon" aria-hidden="true">🎸</span></div>
        <p>En blues en Sol, ces trois accords tombent naturellement sous la bouche. Les trous surlignés se jouent ensemble.</p>
        <div className="chord-grid">
          {chords.map(chord => (
            <article className={`chord-card degree-${chord.degree.toLowerCase()}`} key={chord.degree}>
              <div className="chord-card-header"><strong>{chord.degree}</strong><span><strong>{chord.name}</strong><small>{chord.role}</small></span></div>
              <div className="chord-holes" aria-label={`Trous ${chord.holes.join(', ')}`}>
                {[1, 2, 3, 4, 5, 6].map(hole => <span key={hole} className={chord.holes.includes(hole) ? 'active' : ''}>{hole}</span>)}
              </div>
              <p className="chord-direction">{chord.direction === 'd' ? '↓ Aspirer' : '↑ Souffler'} les trous {chord.holes.join('–')}<br />Référence : {chord.direction === 'd' ? 'Draw' : 'Blow'} {chord.root}</p>
              <p>{chord.description}</p>
            </article>
          ))}
        </div>
        <p className="info-note"><strong>Règle d’or :</strong> I × 4, IV × 2, I × 2, V, IV, I, V. Pour une fin posée, remplace le dernier V par I.</p>
      </section>

      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Choisir son centre tonal</span><h3>Les positions</h3></div><span className="tool-icon" aria-hidden="true">↻</span></div>
        <p>Une position indique quelle note sert de « maison ». Ce ne sont pas des positions différentes des lèvres.</p>
        <div className="position-grid">
          {positions.map(position => (
            <article className="position-card" key={position.num}>
              <div className="position-title"><strong>{position.num}</strong><span><strong>{position.name}</strong><small>{position.mapping}</small></span></div>
              <dl>
                <div><dt>Note maison</dt><dd>{position.home}</dd></div>
                <div><dt>Accord repère</dt><dd>{position.chord}</dd></div>
                <div><dt>Son</dt><dd>{position.sound}</dd></div>
                <div><dt>Styles</dt><dd>{position.genres}</dd></div>
              </dl>
              <p>{position.tip}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Changer d’harmonica</span><h3>Table des tonalités</h3></div></div>
        <div className="key-table-wrapper">
          <table className="key-table">
            <caption>Correspondances courantes entre la tonalité de l’harmonica et les positions</caption>
            <thead><tr><th scope="col">Harmonica</th><th scope="col">1re position</th><th scope="col">2e position</th><th scope="col">3e position</th></tr></thead>
            <tbody>{keys.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={`${row[0]}-${index}`}>{cell}</th> : <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
