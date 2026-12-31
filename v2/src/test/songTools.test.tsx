import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Metronome } from '../components/Metronome'
import { SongEditor } from '../components/SongEditor'
import { SongsView } from '../components/SongsView'
import { normalizeBackup } from '../lib/backup'
import type { Song } from '../types'

const noop = () => undefined
const song: Song = {
  id: 'custom-1',
  title: 'Mon morceau',
  artist: 'Moi',
  suggestedBpm: 92,
  youtubeUrl: 'https://youtu.be/abc123',
  tabs: [{ label: 'Phrase A', notes: [{ h: 4, d: 'b' }, { h: 4, d: 'd' }], lyric: 'Do ré' }]
}

describe('outils de fiche chanson', () => {
  it('affiche le métronome global compact avec le tempo initial', () => {
    const html = renderToString(<Metronome header initialBpm={96} title="Métronome global" />)
    expect(html).toContain('header-metronome')
    expect(html).toContain('Métronome global')
    expect(html).toContain('value="96"')
    expect(html).toContain('Tempo en BPM pour Métronome global')
    expect(html.replace(/<!-- -->/g, '')).toContain('4 temps')
    expect(html).toContain('Démarrer le métronome')
    expect(html).not.toContain('tool-card')
    expect(html).not.toContain('<audio')
  })

  it('préremplit l’éditeur avec le tempo, YouTube et les tablatures', () => {
    const html = renderToString(<SongEditor initialSong={song} onSave={noop} onCancel={noop} />)
    expect(html).toContain('Modifier le morceau')
    expect(html).toContain('value="92"')
    expect(html).toContain('value="https://youtu.be/abc123"')
    expect(html).toContain('4 -4')
    expect(html).toContain('Do ré')
    expect(html).toContain('Enregistrer les modifications')
  })

  it('affiche le cours YouTube sans ancien métronome dans la fiche', () => {
    const data = normalizeBackup({
      songOverrides: { s1: { suggestedBpm: 96, youtubeUrl: 'https://youtu.be/utYggSK_vps' } }
    })
    const html = renderToString(
      <SongsView data={data} selectedId="s1" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(html).not.toContain('metronome-compact')
    expect(html).toContain('song-head-tools-single')
    expect(html.replace(/<!-- -->/g, '')).toContain('96 BPM')
    expect(html).toContain('Voir le cours dans l’appli')
    expect(html).toContain('Ouvrir sur YouTube')
    expect(html).toContain('href="https://youtu.be/utYggSK_vps"')
    expect(html).toContain('Modifier la chanson')
    expect(html).not.toContain('<iframe')
  })

  it('propose un cours direct par défaut sans ouvrir le lecteur avant le clic', () => {
    const html = renderToString(
      <SongsView data={normalizeBackup({})} selectedId="s1" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(html).toContain('Voir le cours dans l’appli')
    expect(html).toContain('href="https://www.youtube.com/watch?v=Fe0jSl2ngSs"')
    expect(html).toContain('Modifier la chanson')
    expect(html).not.toContain('<iframe')
  })

  it('ajoute un enregistreur distinct aux chansons intégrées et personnelles', () => {
    const builtIn = renderToString(
      <SongsView data={normalizeBackup({})} selectedId="s1" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(builtIn).toContain('Enregistrer ma pratique')
    expect(builtIn).toContain('aria-controls="recorder-song-s1"')
    expect(builtIn).toContain('aria-label="Ouvrir l’enregistreur de Mannish Boy"')
    expect(builtIn).not.toContain('<audio')

    const custom = renderToString(
      <SongsView data={normalizeBackup({ customSongs: [song] })} selectedId="custom-1" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(custom).toContain('aria-controls="recorder-song-custom-1"')
    expect(custom).toContain('aria-label="Ouvrir l’enregistreur de Mon morceau"')
    expect(custom).not.toContain('<audio')
  })

  it('affiche le mètre 6/8 corrigé de House of the Rising Sun', () => {
    const html = renderToString(
      <SongsView data={normalizeBackup({})} selectedId="s10" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(html).toContain('6/8')
    expect(html).toContain('deux groupes de trois')
    expect(html).not.toContain('Valse a 3 temps')
    expect(html).not.toContain('Une valse (3 temps)')
  })

})
