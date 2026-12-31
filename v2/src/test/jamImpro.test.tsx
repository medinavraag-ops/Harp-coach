import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ImprovisationSection } from '../components/ImprovisationSection'
import { JamCard, JamSection } from '../components/JamSection'
import { JAM_TRACKS } from '../data/jam'
import { IMPROVISATION_EXERCISES } from '../data/improvisation'
import { BLUES_SCALES } from '../data/scaleContent'
import { normalizeBackup } from '../lib/backup'
import { safeYoutubeUrl, youtubeEmbedUrl, youtubeSearchUrl } from '../lib/youtube'

const noop = () => undefined

describe('sections Jam et Improvisation', () => {
  it('propose six jams valides, quatre vidéos intégrables et six exercices uniques', () => {
    expect(JAM_TRACKS).toHaveLength(6)
    expect(new Set(JAM_TRACKS.map(track => track.id)).size).toBe(6)
    expect(JAM_TRACKS.every(track => safeYoutubeUrl(track.url))).toBe(true)
    expect(JAM_TRACKS.slice(0, 4).every(track => youtubeEmbedUrl(track.url))).toBe(true)
    expect(JAM_TRACKS.slice(4).every(track => youtubeEmbedUrl(track.url) === null)).toBe(true)
    expect(IMPROVISATION_EXERCISES).toHaveLength(6)
    expect(new Set(IMPROVISATION_EXERCISES.map(exercise => exercise.id)).size).toBe(6)
  })

  it('affiche les backing tracks, les lectures intégrées, le formulaire et les liens personnels', () => {
    const html = renderToString(
      <JamSection
        customLinks={[
          { id: 'jam-1', title: 'Mon backing', url: 'https://youtu.be/abc123', key: 'Sol', bpm: 80 },
          { id: 'jam-2', title: 'Mon backing direct', url: 'https://youtu.be/utYggSK_vps' }
        ]}
        onAdd={noop}
        onDelete={noop}
      />
    )
    expect(html.match(/class="jam-card"/g)).toHaveLength(8)
    expect(html).toContain('Blues en Sol · 60 BPM')
    expect(html).toContain('Ré dorien · 70 BPM')
    expect(html).toContain('Ajouter un lien YouTube personnel')
    expect(html).toContain('Mon backing')
    expect(html).toContain('Mon backing direct')
    expect(html).toContain('href="https://youtu.be/abc123"')
    expect(html).toContain('recherche YouTube')
    expect(html.match(/Lire dans l’appli/g)).toHaveLength(5)
    expect(html).not.toContain('<iframe')
  })

  it('ouvre immédiatement le lecteur d’une vidéo personnelle directe', () => {
    const html = renderToString(
      <JamCard track={{ id: 'jam-new', title: 'Nouveau jam', url: 'https://youtu.be/utYggSK_vps' }} initialPlaying />
    )
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Masquer le lecteur')
    expect(html).toContain('<iframe')
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/utYggSK_vps"')
  })

  it('ne force pas de lecteur pour une recherche YouTube', () => {
    const html = renderToString(
      <JamCard track={{ id: 'jam-search', title: 'Recherche jam', url: youtubeSearchUrl('blues en Sol') }} initialPlaying />
    )
    expect(html).not.toContain('<iframe')
    expect(html).not.toContain('Lire dans l’appli')
    expect(html).toContain('Rechercher sur YouTube')
  })

  it('affiche les tonalités, le sélecteur de jam et les boutons des six exercices', () => {
    const data = normalizeBackup({ progress: { 'impro-maison': { status: 4, note: 'Plus détendu' } } })
    const html = renderToString(<ImprovisationSection data={data} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('Do majeur')
    expect(html).toContain('Sol blues')
    expect(html).toContain('Ré mineur')
    expect(html).toContain('Mixolydien')
    expect(BLUES_SCALES).toHaveLength(4)
    expect(html).toContain('Sol pentatonique majeure')
    expect(html).toContain('Sol pentatonique mineure')
    expect(html).toContain('Gamme de Sol blues')
    expect(html).toContain('Gamme de Ré blues')
    expect(html).toContain('1–♭3–4–♭5–5–♭7–8')
    expect(html).toContain('Choisis une maison')
    expect(html.match(/class="impro-exercise"/g)).toHaveLength(6)
    expect(html.match(/class="button secondary exercise-jam-toggle"/g)).toHaveLength(6)
    expect(html.match(/class="recorder-toggle"/g)).toHaveLength(6)
    expect(html).toContain('Backing track à utiliser')
    expect(html).toContain('Trouve ta note maison')
    expect(html).toContain('Ton solo d’une minute')
    expect(html).toContain('Plus détendu')
    expect(html.replace(/<!-- -->/g, '')).toContain('1/6')
    expect(html).not.toContain('<iframe')
  })
})
