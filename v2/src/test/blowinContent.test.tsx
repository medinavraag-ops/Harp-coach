import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TabList } from '../components/TabList'
import { SONGS } from '../data'
import { BLOWIN_MEASURES, BLOWIN_TABS } from '../data/blowinContent'
import { formatNote, noteDescription, parseTab, tabsToText } from '../lib/tabs'
import type { Tab, TabNote } from '../types'

const signature = (note: TabNote) => `${note.d}${note.h}:${note.beats ?? 1}${note.tie ? `:${note.tie}` : ''}`

describe('Blowin’ in the Wind aligné sur la partition fournie', () => {
  it('retranscrit les 24 mesures avec leurs hauteurs, durées et liaisons', () => {
    expect(BLOWIN_MEASURES.map(measure => measure.map(signature))).toEqual([
      ['b6:2', 'b6:1', 'b6:1'],
      ['d6:2', 'b6:1', 'd5:1'],
      ['b6:2', 'b5:1', 'd4:1'],
      ['b4:3', 'b5:1'],
      ['b6:3', 'b6:1'],
      ['d6:2', 'b6:1', 'd5:1'],
      ['b6:4:start'],
      ['b6:2:stop', 'b5:1', 'd5:1'],
      ['b6:2', 'b6:1', 'b6:1'],
      ['d6:2', 'b6:1', 'd5:1'],
      ['b6:2', 'b5:1', 'd4:1'],
      ['b4:3', 'b5:1'],
      ['b6:2', 'b6:1', 'b5:1'],
      ['d5:2', 'd5:1', 'b5:1'],
      ['d4:4:start'],
      ['d4:2:stop', 'b5:1', 'd5:1'],
      ['b6:2', 'b6:1', 'b6:1'],
      ['d6:2', 'b6:1', 'd5:1'],
      ['b6:2', 'b5:1', 'd4:1'],
      ['b4:3', 'b5:1'],
      ['b6:3', 'b6:1'],
      ['d6:2', 'b6:1', 'd5:1'],
      ['b6:4:start'],
      ['b6:3:stop', 'b5:1']
    ])
  })

  it('vérifie quatre temps par mesure et quatre mesures par groupe', () => {
    expect(BLOWIN_MEASURES).toHaveLength(24)
    for (const [index, measure] of BLOWIN_MEASURES.entries()) {
      expect(measure.reduce((total, note) => total + (note.beats ?? 1), 0), `Mesure ${index + 1}`).toBe(4)
    }
    expect(BLOWIN_TABS).toHaveLength(6)
    expect(BLOWIN_TABS.map(tab => tab.label)).toEqual([
      'Mesures 1–4', 'Mesures 5–8', 'Mesures 9–12',
      'Mesures 13–16', 'Mesures 17–20', 'Mesures 21–24'
    ])
    for (const tab of BLOWIN_TABS) {
      expect(tab.notes.filter(note => note.sep)).toHaveLength(4)
    }
    expect(BLOWIN_TABS.flatMap(tab => tab.notes.filter(note => !note.sep))).toEqual(BLOWIN_MEASURES.flat())
  })

  it('place les trois liaisons aux bonnes mesures et affiche le symbole', () => {
    const ties = BLOWIN_MEASURES.flatMap((measure, index) => measure.map(note => ({ measure: index + 1, note }))).filter(item => item.note.tie)
    expect(ties.map(item => [item.measure, item.note.tie, item.note.beats])).toEqual([
      [7, 'start', 4], [8, 'stop', 2],
      [15, 'start', 4], [16, 'stop', 2],
      [23, 'start', 4], [24, 'stop', 3]
    ])
    expect(formatNote(BLOWIN_MEASURES[6][0])).toBe('↑6⁴‿')
    expect(formatNote(BLOWIN_MEASURES[7][0])).toBe('‿↑6²')
    expect(formatNote(BLOWIN_MEASURES[22][0])).toBe('↑6⁴‿')
    expect(formatNote(BLOWIN_MEASURES[23][0])).toBe('‿↑6³')
    expect(noteDescription(BLOWIN_MEASURES[6][0])).toContain('liée à la note suivante')
    expect(noteDescription(BLOWIN_MEASURES[7][0])).toContain('liée à la note précédente')
    const html = renderToString(<TabList tabs={BLOWIN_TABS.slice(0, 2)} />)
    expect(html).toContain('‿ Liaison : ne pas réattaquer')
    expect(html).toContain('↑6⁴‿')
    expect(html).toContain('‿↑6²')
  })

  it('conserve les liaisons dans un aller-retour d’édition', () => {
    const original: Tab[] = [{
      label: 'Liaison',
      notes: [
        { h: 6, d: 'b', beats: 4, tie: 'start' },
        { sep: true },
        { h: 6, d: 'b', beats: 2, tie: 'stop' }
      ]
    }]
    const text = tabsToText(original)
    expect(text).toBe('6x4‿ | ‿6x2')
    const { tabs, errors } = parseTab(text)
    expect(errors).toEqual([])
    expect(tabs[0].notes).toEqual(original[0].notes)
  })

  it('applique le tempo et les six groupes à la chanson s9 dans la V2', () => {
    const song = SONGS.find(item => item.id === 's9')
    expect(song?.suggestedBpm).toBe(140)
    expect(song?.bpmRange).toEqual([50, 140])
    expect(song?.timeSignature).toBe(4)
    expect(song?.tempoInfo).toContain('140')
    expect(song?.masteryLevels).toContain('Joue les 24 mesures fluides à 140 BPM')
    expect(song?.tabs).toEqual(BLOWIN_TABS)
  })
})
