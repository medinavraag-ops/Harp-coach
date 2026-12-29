import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ImprovisationSection } from '../components/ImprovisationSection'
import { JamSection } from '../components/JamSection'
import { JAM_TRACKS } from '../data/jam'
import { IMPROVISATION_EXERCISES } from '../data/improvisation'
import { normalizeBackup } from '../lib/backup'
import { safeYoutubeUrl } from '../lib/youtube'

const noop = () => undefined

describe('sections Jam et Improvisation', () => {
  it('propose six jams valides et six exercices avec des identifiants uniques', () => {
    expect(JAM_TRACKS).toHaveLength(6)
    expect(new Set(JAM_TRACKS.map(track => track.id)).size).toBe(6)
    expect(JAM_TRACKS.every(track => safeYoutubeUrl(track.url))).toBe(true)
    expect(IMPROVISATION_EXERCISES).toHaveLength(6)
    expect(new Set(IMPROVISATION_EXERCISES.map(exercise => exercise.id)).size).toBe(6)
  })

  it('affiche les backing tracks, le formulaire et les liens personnels', () => {
    const html = renderToString(
      <JamSection
        customLinks={[{ id: 'jam-1', title: 'Mon backing', url: 'https://youtu.be/abc123', key: 'Sol', bpm: 80 }]}
        onAdd={noop}
        onDelete={noop}
      />
    )
    expect(html.match(/class="jam-card"/g)).toHaveLength(7)
    expect(html).toContain('Blues en Sol · 60 BPM')
    expect(html).toContain('Mineur en Ré · 70 BPM')
    expect(html).toContain('Ajouter un lien YouTube personnel')
    expect(html).toContain('Mon backing')
    expect(html).toContain('href="https://youtu.be/abc123"')
    expect(html).toContain('recherche YouTube')
  })

  it('affiche les tonalités, les principes et la progression des exercices', () => {
    const data = normalizeBackup({ progress: { 'impro-maison': { status: 4, note: 'Plus détendu' } } })
    const html = renderToString(<ImprovisationSection data={data} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('Do majeur')
    expect(html).toContain('Sol blues')
    expect(html).toContain('Ré mineur')
    expect(html).toContain('Mixolydien')
    expect(html).toContain('Choisis une maison')
    expect(html.match(/class="impro-exercise"/g)).toHaveLength(6)
    expect(html).toContain('Trouve ta note maison')
    expect(html).toContain('Ton solo d’une minute')
    expect(html).toContain('Plus détendu')
    expect(html.replace(/<!-- -->/g, '')).toContain('1/6')
  })
})
