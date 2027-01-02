import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SongsView } from '../components/SongsView'
import { SONGS } from '../data'
import { SCORE_CONTENT, SCORE_SONG_IDS } from '../data/scoreContent'
import { normalizeBackup } from '../lib/backup'
import { parseMeter, scorePitch } from '../lib/score'
import type { Song, TabNote } from '../types'

const noop = () => undefined
const data = normalizeBackup({})
const clean = (html: string) => html.replace(/<!-- -->/g, '')

function song(id: string): Song {
  const result = SONGS.find(item => item.id === id)
  if (!result) throw new Error(`Chanson introuvable : ${id}`)
  return result
}

function notes(measures: TabNote[][]): TabNote[] {
  return measures.flatMap(measure => measure)
}

function tabNotes(item: Song): TabNote[] {
  return (item.tabs ?? []).flatMap(tab => tab.notes).filter(note => !note.sep)
}

function midis(measure: TabNote[]): number[] {
  return measure.map(note => scorePitch(note).midi)
}

describe('partitions libres et adaptations harmonica', () => {
  it('couvre les dix mélodies éligibles et conserve Blowin en onzième partition', () => {
    expect(SCORE_SONG_IDS).toEqual(['s2', 's3', 's4', 's8', 's10', 's14', 's15', 's16', 's17', 's18'])
    expect(SONGS.filter(item => item.scoreMeasures).map(item => item.id)).toEqual([
      's2', 's3', 's4', 's8', 's9', 's10', 's14', 's15', 's16', 's17', 's18'
    ])
  })

  it('valide les mètres, les notes, les sources et l’alignement des tablatures', () => {
    for (const id of SCORE_SONG_IDS) {
      const content = SCORE_CONTENT[id]
      const item = song(id)
      const meter = parseMeter(content.meter)
      expect(item.meter, id).toBe(content.meter)
      expect(item.scoreMeasures, id).toHaveLength(content.measures.length)
      expect(item.scoreChords, id).toHaveLength(content.chords.length)
      expect(item.scoreSourceUrl, id).toMatch(/^https:\/\//)
      expect(item.scoreSourceLabel?.length, id).toBeGreaterThan(3)
      expect(item.scoreLicense?.length, id).toBeGreaterThan(3)
      expect(item.tabs, id).toHaveLength(content.tabGroups.length)
      content.measures.forEach((measure, measureIndex) => {
        const offset = content.offsets?.[measureIndex] ?? 0
        const duration = measure.reduce((total, note) => total + (note.beats ?? 1), offset)
        expect(duration, `${id} · mesure ${measureIndex + 1}`).toBeCloseTo(meter.beats, 5)
        measure.forEach(note => {
          if (!note.rest) expect(() => scorePitch(note), `${id} · mesure ${measureIndex + 1}`).not.toThrow()
        })
      })
      const expectedMeasures = id === 's18' ? content.measures.slice(0, 8) : content.measures
      expect(tabNotes(item), id).toEqual(notes(expectedMeasures))
      item.tabs?.forEach(tab => expect(tab.sourceUrl, `${id} · ${tab.label}`).toBe(content.sourceUrl))
    }
  })

  it('contrôle le nombre de mesures et de groupes de tablature', () => {
    const expected: Record<string, [number, number]> = {
      s2: [24, 6],
      s3: [15, 5],
      s4: [10, 2],
      s8: [11, 4],
      s10: [10, 5],
      s14: [8, 4],
      s15: [8, 2],
      s16: [8, 2],
      s17: [9, 2],
      s18: [12, 2]
    }
    for (const [id, [measureCount, tabCount]] of Object.entries(expected)) {
      expect(song(id).scoreMeasures, id).toHaveLength(measureCount)
      expect(song(id).tabs, id).toHaveLength(tabCount)
    }
  })

  it('vérifie les incipits, les anacrouses et les corrections musicales', () => {
    expect(midis(song('s2').scoreMeasures![0])).toEqual([76, 76, 77, 79])
    expect(song('s2').scoreMeasures![3].map(note => note.beats ?? 1)).toEqual([1.5, 0.5, 2])
    expect(song('s3').scoreMeasures!.flat().some(note => note.rest)).toBe(true)
    expect(midis(song('s4').scoreMeasures![0])).toEqual([72, 74, 76, 79])
    expect(song('s8').scoreMeasureOffsets?.[0]).toBe(2)
    expect(midis(song('s8').scoreMeasures![3])).toContain(69)
    expect(song('s10').position).toBe('3e')
    expect(song('s10').scoreMeasureOffsets?.[0]).toBe(2)
    expect(midis(song('s10').scoreMeasures![0])).toEqual([74])
    expect(song('s10').desc).toContain('Animals')
    expect(song('s10').tabs?.[4].lyric).toBeUndefined()
    expect(notes(song('s14').scoreMeasures!).filter(note => !note.sep)).toHaveLength(32)
    expect(song('s14').scoreMeasures![4].map(note => note.beats ?? 1)).toEqual([0.5, 0.5, 0.5, 0.5, 1, 1])
    expect(song('s14').scoreLicenseUrl).toBe('https://creativecommons.org/licenses/by-sa/2.5/')
    expect(song('s15').scoreMeasures![7].map(note => note.beats ?? 1)).toEqual([4])
    expect(song('s16').meter).toBe('4/4')
    expect(midis(song('s16').scoreMeasures![0])).toEqual([76, 72, 67, 72])
    expect(song('s17').scoreMeasureOffsets?.[0]).toBe(2)
    expect(song('s17').scoreMeasures![8].some(note => note.rest)).toBe(true)
    expect(song('s18').scoreMeasures!.slice(8)).toEqual(song('s18').scoreMeasures!.slice(0, 4))
    expect(song('s18').tips).toContain('1–2–1')
  })

  it('affiche chaque partition avec son mètre et sa source dans la fiche', () => {
    for (const id of SCORE_SONG_IDS) {
      const content = SCORE_CONTENT[id]
      const html = clean(renderToString(
        <SongsView
          data={data}
          selectedId={id}
          onSelect={noop}
          onStatusChange={noop}
          onAddSong={noop}
          onUpdateSong={noop}
          onDeleteSong={noop}
        />
      ))
      expect(html, id).toContain('class="score-view"')
      expect(html, id).toContain(`data-meter="${content.meter}"`)
      expect(html, id).toContain('class="score-source"')
      expect(html, id).toContain(content.sourceUrl)
      expect(html, id).toContain('Adaptation harmonica simplifiée et originale')
    }
  })
})
