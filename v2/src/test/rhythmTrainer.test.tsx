import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RhythmRecording, RhythmResult, RhythmTrainer } from '../components/RhythmTrainer'
import { createBeatSchedule, matchOnsetsToBeats, summarizeRhythm } from '../lib/rhythm'

describe('outil Rythme', () => {
  it('reste inactive au rendu sans ouvrir le micro', () => {
    const html = renderToString(<RhythmTrainer initialBpm={75} />).replace(/<!-- -->/g, '')
    expect(html).toContain('Suis-je dans le temps ?')
    expect(html).toContain('Démarrer le test de pulsation')
    expect(html).toContain('75 BPM')
    expect(html).toContain('utilise un casque')
    expect(html).toContain('M’entendre dans le casque')
    expect(html).toContain('Enregistrer le test avec les clics')
    expect(html).toContain('éviter le larsen')
    expect(html).toContain('Prototype indicatif')
    expect(html).toContain('<option value="12">12</option>')
    expect(html).toContain('Pour le 6/8, choisis 6 temps')
    expect(html).toContain('pour le 12/8, choisis 12')
    expect(html).not.toContain('<audio')
    expect(html).not.toContain('rhythm-result')
    expect(html).not.toContain('Compte d’entrée')
  })

  it('présente le bilan, la frise et le détail des écarts', () => {
    const schedule = createBeatSchedule(0, 120, 4, 1, 0)
    const hits = matchOnsetsToBeats([-0.02, 0.51, 1.04, 1.56], schedule, 50)
    const summary = summarizeRhythm(hits, 4)
    const html = renderToString(<RhythmResult summary={summary} hits={hits} />).replace(/<!-- -->/g, '')
    expect(html).toContain('75%')
    expect(html).toContain('Dans le temps')
    expect(html).toContain('En retard')
    expect(html).toContain('Non détectées')
    expect(html).toContain('Écart absolu moyen')
    expect(html.match(/rhythm-beat on-time/g)).toHaveLength(3)
    expect(html.match(/rhythm-beat late/g)).toHaveLength(1)
    expect(html).toContain('Voir le détail des attaques détectées')
  })

  it('prépare la réécoute et le téléchargement ou attend la fin de l’enregistrement', () => {
    const html = renderToString(
      <RhythmRecording audio={{ url: 'blob:test', filename: 'harpcoach-rhythm-test-2026-12-30.webm', size: 2048 }} pending={false} />
    ).replace(/<!-- -->/g, '')
    expect(html).toContain('<audio')
    expect(html).toContain('src="blob:test"')
    expect(html).toContain('download="harpcoach-rhythm-test-2026-12-30.webm"')
    expect(html).toContain('2 Ko')
    expect(html).toContain('Télécharge ce fichier si tu veux le conserver après rechargement.')
    const pending = renderToString(<RhythmRecording audio={null} pending />)
    expect(pending).toContain('Préparation de l’enregistrement…')
    expect(pending).not.toContain('<audio')
  })
})
