import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BendTrainer } from '../components/BendTrainer'
import { BluesGrid, bluesBarsForVariant } from '../components/BluesGrid'
import { ChordsPositionsView } from '../components/ChordsPositionsView'
import { HarmonicaChart } from '../components/HarmonicaChart'
import { LexiconView } from '../components/LexiconView'
import { ToolsView } from '../components/ToolsView'
import { LEXICON } from '../data'
import { normalizeBackup } from '../lib/backup'

const data = normalizeBackup({})
const noop = () => undefined

describe('nouveaux outils', () => {
  it('colorie chaque degré tout en gardant 3 lignes de 4 mesures', () => {
    const html = renderToString(<BluesGrid />)
    expect(html.match(/<tr>/g)).toHaveLength(3)
    expect(html.match(/<td/g)).toHaveLength(12)
    expect(html.match(/class="degree-i"/g)).toHaveLength(7)
    expect(html.match(/class="degree-iv"/g)).toHaveLength(3)
    expect(html.match(/class="degree-v"/g)).toHaveLength(1)
    expect(html).toContain('class="degree-v turnaround"')
    expect(html).toContain('blues-legend')
  })

  it('applique Quick IV uniquement à la mesure 2', () => {
    const standard = bluesBarsForVariant('standard')
    const quick = bluesBarsForVariant('quick-iv')
    expect(standard.map(bar => bar.degree).join(' ')).toBe('I I I I IV IV I I V IV I V')
    expect(quick.map(bar => bar.degree).join(' ')).toBe('I IV I I IV IV I I V IV I V')
    expect(quick[1]).toMatchObject({ n: 2, degree: 'IV', chord: 'Do', key: 'C', home: 'Blow 4' })
    expect(quick[0]).toBe(standard[0])
    expect(quick[2]).toBe(standard[2])
    expect(renderToString(<BluesGrid />)).toContain('Variante Quick IV')
  })

  it('affiche le lexique, les accords et les positions', () => {
    const lexicon = renderToString(<LexiconView />)
    expect(lexicon).toContain('Blow / Souffler')
    expect(lexicon).toContain('1ère position (straight harp)')
    expect(lexicon).toContain('Musique générale')
    expect(lexicon).toContain('Staccato')
    expect(lexicon).toContain('la blue note du 2 aspiré')
    expect(lexicon).not.toContain('le Do soufflé crée une tension blues')
    expect(lexicon.replace(/<!-- -->/g, '')).toContain(`${LEXICON.flatMap(category => category.terms).length} termes`)
    const theory = renderToString(<ChordsPositionsView />)
    expect(theory).toContain('Les 3 accords du blues')
    expect(theory).toContain('Straight harp')
    expect(theory).toContain('Cross harp')
    expect(theory).toContain('Table des tonalités')
    expect(theory).toContain('Ré mineur')
    expect(theory).toContain('Bende-le vers Fa pour jouer une blue note')
    expect(theory).not.toContain('Le Do soufflé crée une tension')
  })

  it('remplace l’ancien tableau par le clavier de référence 10×8', () => {
    const html = renderToString(<HarmonicaChart />)
    expect(html.match(/class="keyboard-cell /g)).toHaveLength(80)
    expect(html).toContain('keyboard-table-responsive')
    expect(html).toContain('Bends aspirés')
    expect(html).toContain('Bends soufflés')
    expect(html).toContain('Notes naturelles et bends')
    expect(html).not.toContain('bend-chip')
  })

  it('prépare l’entraîneur micro sans élément audio ni accès au micro au rendu', () => {
    const html = renderToString(<BendTrainer />)
    expect(html).toContain('Viser les différents bends')
    expect(html).toContain('Bends aspirés')
    expect(html).toContain('Bends soufflés')
    expect(html).toContain('Activer le micro')
    expect(html).not.toContain('<audio')
  })

  it('donne accès aux six catégories depuis les outils', () => {
    const html = renderToString(<ToolsView data={data} onAddJamLink={noop} onDeleteJamLink={noop} />)
    expect(html).toContain('Pratique')
    expect(html).toContain('Rythme')
    expect(html).toContain('Jam')
    expect(html).not.toContain('Improvisation')
    expect(html).toContain('Lexique')
    expect(html).toContain('Accords &amp; positions')
    expect(html).toContain('Notes &amp; bends')
    expect(html).not.toContain('metronome-card')
    expect(html).toContain('métronome du bandeau')
    expect(html).toContain('Blues en 12 mesures')
  })
})
