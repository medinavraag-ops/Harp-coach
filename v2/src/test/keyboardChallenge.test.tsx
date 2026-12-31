import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HarmonicaChart } from '../components/HarmonicaChart'
import { HarmonicaKeyboardChallenge } from '../components/HarmonicaKeyboardChallenge'

const clean = (html: string) => html.replace(/<!-- -->/g, '')

describe('clavier harmonica interactif et référence', () => {
  it('affiche dix colonnes, huit lignes et 80 cases réellement vides dans l’exercice', () => {
    const html = clean(renderToString(<HarmonicaKeyboardChallenge />))
    expect(html.match(/<tr[\s>]/g)).toHaveLength(9)
    expect(html.match(/<th scope="col"/g)).toHaveLength(11)
    expect(html.match(/<th scope="row"/g)).toHaveLength(8)
    expect(html.match(/class="keyboard-cell /g)).toHaveLength(80)
    expect(html.match(/<strong><\/strong>/g)).toHaveLength(80)
    expect(html.match(/<small><\/small>/g)).toHaveLength(80)
    expect(html.match(/case vide/g)).toHaveLength(80)
    expect(html.match(/class="keyboard-cell[^"]*invalid/g)).toBeNull()
    expect(html).not.toContain('Impossible</small>')
    expect(html).toContain('Harmonica en Do · 10 colonnes · 8 lignes')
    expect(html).toContain('keyboard-table-responsive')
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

  it('remplit le clavier de référence avec 32 notes et 48 cases impossibles', () => {
    const html = clean(renderToString(<HarmonicaChart />))
    expect(html.match(/<span class="keyboard-cell /g)).toHaveLength(80)
    expect(html.match(/<strong>—<\/strong>/g)).toHaveLength(48)
    expect(html).toContain('Do<span class="keyboard-octave">4</span>')
    expect(html).toContain('Mi<span class="keyboard-octave">6</span>')
    expect(html).toContain('<option value="Do" selected="">Do</option>')
    expect(html).toContain('<option value="Sol">Sol</option>')
    expect(html).toContain('Bends soufflés')
    expect(html).toContain('Bends aspirés')
    expect(html).toContain('ne permettent pas de bend standard')
    expect(html).not.toContain('<button')
  })

  it('impose une largeur fluide et masque les octaves sur petit écran', () => {
    const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8')
    const rule = css.match(/\.keyboard-table-responsive\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('width: 100%')
    expect(rule).toContain('min-width: 0')
    expect(css).toContain('overflow-x: hidden')
    expect(css).toContain('@media (max-width: 600px)')
    expect(css).toContain('.keyboard-table-responsive .keyboard-octave')
  })

  it('explique le remplissage sans demander de micro', () => {
    const html = renderToString(<HarmonicaKeyboardChallenge />)
    expect(html).toContain('les cases sont vides au départ')
    expect(html).toContain('pas les overblows ou overdraws')
    expect(html).not.toContain('<audio')
    expect(html).not.toContain('Activer le micro')
  })
})
