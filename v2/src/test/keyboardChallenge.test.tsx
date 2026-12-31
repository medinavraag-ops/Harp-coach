import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HarmonicaKeyboardChallenge } from '../components/HarmonicaKeyboardChallenge'

const clean = (html: string) => html.replace(/<!-- -->/g, '')

describe('clavier harmonica interactif', () => {
  it('affiche exactement dix colonnes et huit lignes avec 80 cases', () => {
    const html = clean(renderToString(<HarmonicaKeyboardChallenge />))
    expect(html.match(/<tr[\s>]/g)).toHaveLength(9)
    expect(html.match(/<th scope="col"/g)).toHaveLength(11)
    expect(html.match(/<th scope="row"/g)).toHaveLength(8)
    expect(html.match(/class="keyboard-cell /g)).toHaveLength(80)
    expect(html.match(/>Impossible<\/small>/g)).toHaveLength(48)
    expect(html).toContain('Harmonica en Do · 10 colonnes · 8 lignes')
    expect(html).toContain('↑ −3')
    expect(html).toContain('↑ naturel')
    expect(html).toContain('↓ naturel')
    expect(html).toContain('↓ −3')
  })

  it('propose Do par défaut, douze tonalités et cinq phrases transposables', () => {
    const html = clean(renderToString(<HarmonicaKeyboardChallenge />))
    expect(html).toContain('Tonalité de l’harmonica')
    expect(html).toContain('<option value="Do" selected="">Do</option>')
    expect(html).toContain('<option value="Sol">Sol</option>')
    expect(html).toContain('<option value="Si">Si</option>')
    expect(html).toContain('Arpège majeur')
    expect(html).toContain('Gamme majeure')
    expect(html).toContain('Bend du 4 aspiré')
    expect(html).toContain('Blue note du 2 aspiré')
    expect(html).toContain('Bend du 8 soufflé')
    expect(html).toContain('À toi de jouer : trouve Do pour commencer.')
    expect(html).toContain('Note 1 sur 4 : joue Do')
  })

  it('explique les familles de lignes et ne demande aucun micro', () => {
    const html = renderToString(<HarmonicaKeyboardChallenge />)
    expect(html).toContain('les 3 lignes du haut sont les bends soufflés')
    expect(html).toContain('les 2 du milieu les notes naturelles')
    expect(html).toContain('les 3 du bas les bends aspirés')
    expect(html).toContain('pas les overblows ou overdraws')
    expect(html).not.toContain('<audio')
    expect(html).not.toContain('Activer le micro')
  })
})
