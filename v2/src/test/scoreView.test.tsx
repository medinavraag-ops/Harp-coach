import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ScoreView } from '../components/ScoreView'
import { SongsView } from '../components/SongsView'
import { SONGS } from '../data'
import { BLOWIN_CHORDS, BLOWIN_MEASURES } from '../data/blowinContent'
import { normalizeBackup } from '../lib/backup'
import { ledgerSteps, parseMeter, pitchForMidi, scorePitch, scoreY } from '../lib/score'

const noop = () => undefined
const clean = (html: string) => html.replace(/<!-- -->/g, '')

describe('moteur de partition', () => {
  it('convertit les notes de l’harmonica en hauteurs et positions justes', () => {
    expect(pitchForMidi(60)).toMatchObject({ name: 'C', octave: 4, step: -2 })
    expect(scorePitch({ h: 4, d: 'b' })).toMatchObject({ midi: 72, name: 'C', octave: 5, step: 5 })
    expect(scorePitch({ h: 4, d: 'd' })).toMatchObject({ midi: 74, name: 'D', octave: 5, step: 6 })
    expect(scorePitch({ h: 5, d: 'b' })).toMatchObject({ midi: 76, name: 'E', octave: 5, step: 7 })
    expect(scorePitch({ h: 5, d: 'd' })).toMatchObject({ midi: 77, name: 'F', octave: 5, step: 8 })
    expect(scorePitch({ h: 6, d: 'b' })).toMatchObject({ midi: 79, name: 'G', octave: 5, step: 9 })
    expect(scorePitch({ h: 6, d: 'd' })).toMatchObject({ midi: 81, name: 'A', octave: 5, step: 10 })
    expect(scoreY(10)).toBe(94)
    expect(ledgerSteps(9)).toEqual([])
    expect(ledgerSteps(10)).toEqual([10])
    expect(ledgerSteps(12)).toEqual([10, 12])
    expect(ledgerSteps(-2)).toEqual([-2])
    expect(ledgerSteps(-4)).toEqual([-2, -4])
    expect(scorePitch({ h: 3, d: 'bd', b: 2 })).toMatchObject({ midi: 69, name: 'A', octave: 4 })
    expect(scorePitch({ h: 2, d: 'bd', b: 2 })).toMatchObject({ midi: 65, name: 'F', octave: 4 })
    expect(() => scorePitch({ h: [4, 5], d: 'b' })).toThrow('note unique')
    expect(() => scorePitch({ h: 5, d: 'bd', b: 1 })).toThrow('Bend invalide')
    expect(parseMeter('6/8')).toEqual({ numerator: 6, unit: 8, beats: 3 })
    expect(parseMeter('3/4')).toEqual({ numerator: 3, unit: 4, beats: 3 })
    expect(() => parseMeter('4/5')).toThrow('Mètre invalide')
  })

  it('rend six systèmes, 60 notes, les durées et les trois liaisons', () => {
    const html = clean(renderToString(
      <ScoreView measures={BLOWIN_MEASURES} chords={BLOWIN_CHORDS} bpm={140} title="Blowin’ in the Wind" />
    ))
    expect(html.match(/class="score-system"/g)).toHaveLength(6)
    expect(html.match(/class="score-note"/g)).toHaveLength(60)
    expect(html.match(/class="score-tie"/g)).toHaveLength(3)
    expect(html.match(/data-beats="4"/g)).toHaveLength(3)
    expect(html.match(/data-beats="3"/g)).toHaveLength(6)
    expect(html).toContain('data-from="7" data-to="8"')
    expect(html).toContain('data-from="15" data-to="16"')
    expect(html).toContain('data-from="23" data-to="24"')
    expect(html).toContain('class="score-barline score-final-barline"')
    expect(html).toContain('𝄞')
    expect(html).toContain('♩ = 140')
    expect(BLOWIN_CHORDS).toHaveLength(24)
  })

  it('affiche la partition dans la fiche s9 avant la tablature', () => {
    const song = SONGS.find(item => item.id === 's9')
    expect(song?.scoreMeasures).toEqual(BLOWIN_MEASURES)
    expect(song?.scoreChords).toEqual(BLOWIN_CHORDS)
    const html = clean(renderToString(
      <SongsView
        data={normalizeBackup({})}
        selectedId="s9"
        onSelect={noop}
        onStatusChange={noop}
        onAddSong={noop}
        onUpdateSong={noop}
        onDeleteSong={noop}
      />
    ))
    expect(html).toContain('class="score-view"')
    expect(html.match(/class="score-svg"/g)).toHaveLength(6)
    expect(html).toContain('140 BPM')
    expect(html.indexOf('class="score-view"')).toBeLessThan(html.indexOf('class="tab-list"'))
  })

  it('garde la partition de référence visible avec une ancienne tablature personnelle', () => {
    const html = clean(renderToString(
      <SongsView
        data={normalizeBackup({
          songOverrides: {
            s9: { tabs: [{ label: 'Ma tablature personnelle', notes: [{ h: 4, d: 'b' }] }] }
          }
        })}
        selectedId="s9"
        onSelect={noop}
        onStatusChange={noop}
        onAddSong={noop}
        onUpdateSong={noop}
        onDeleteSong={noop}
      />
    ))
    expect(html).toContain('class="score-view"')
    expect(html.match(/class="score-svg"/g)).toHaveLength(6)
    expect(html).toContain('Partition de référence')
    expect(html).toContain('Ta tablature personnelle reste affichée plus bas')
    expect(html).toContain('Ma tablature personnelle')
  })

  it('passe à deux mesures par système sur petit écran sans largeur minimale', () => {
    const html = clean(renderToString(
      <ScoreView measures={BLOWIN_MEASURES} chords={BLOWIN_CHORDS} bpm={140} title="Blowin’ in the Wind" measuresPerSystem={2} />
    ))
    expect(html.match(/class="score-system"/g)).toHaveLength(12)
    expect(html).toContain('data-measures-per-system="2"')
    const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.score-scroll\s*\{[^}]*overflow-x:\s*hidden/)
    expect(css).not.toMatch(/\.score-svg\s*\{[^}]*min-width:\s*[1-9]/)
  })

  it('dessine les croches, les notes pointées et les silences', () => {
    const html = clean(renderToString(
      <ScoreView
        measures={[[
          { h: 4, d: 'b', beats: 0.5 },
          { rest: true, beats: 0.5 },
          { h: 4, d: 'd', beats: 1.5 },
          { h: 4, d: 'b', beats: 1.5 }
        ]]}
        meter="4/4"
        title="Rythme"
      />
    ))
    expect(html.match(/class="score-flag"/g)).toHaveLength(1)
    expect(html.match(/class="score-rest"/g)).toHaveLength(1)
    expect(html.match(/class="score-dot"/g)).toHaveLength(2)
    expect(html).toContain('data-meter="4/4"')
    expect(html).toContain('Silence · 0.5 temps')
  })

  it('prolonge une liaison entre deux systèmes', () => {
    const whole = (tie?: 'start' | 'stop') => ({ h: 6, d: 'b' as const, beats: 4, ...(tie ? { tie } : {}) })
    const html = clean(renderToString(
      <ScoreView
        measures={[[whole()], [whole('start')], [whole('stop')], [whole()]]}
        measuresPerSystem={2}
        title="Liaison"
      />
    ))
    expect(html).toContain('data-from="2" data-to="3" data-continuation="start"')
    expect(html).toContain('data-from="2" data-to="3" data-continuation="end"')
  })
})
