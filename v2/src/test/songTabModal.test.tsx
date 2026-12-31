import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ExercisesView } from '../components/ExercisesView'
import { SongTabModal } from '../components/SongTabModal'
import { SongsView } from '../components/SongsView'
import { SONGS } from '../data'
import { exerciseIdsForSong, songIdsForExercise } from '../data/contentLinks'
import { normalizeBackup } from '../lib/backup'

const noop = () => undefined
const data = normalizeBackup({})

describe('liens et fenêtre de tablature entre exercices et chansons', () => {
  it('affiche une fenêtre accessible avec le titre et toute la tablature', () => {
    const song = SONGS.find(item => item.id === 's14')!
    const html = renderToString(<SongTabModal song={song} onClose={noop} onOpenSong={noop} />).replace(/<!-- -->/g, '')
    expect(html).toContain('tab-modal-backdrop')
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('Tablature du morceau lié')
    expect(html).toContain('Frère Jacques')
    expect(html).toContain('Frère Jacques (×2)')
    expect(html).toContain('Dormez-vous (×2)')
    expect(html).toContain('Fermer la tablature de Frère Jacques')
    expect(html).toContain('Ouvrir la fiche de Frère Jacques')
    expect(renderToString(<SongTabModal song={null} onClose={noop} />)).toBe('')
  })

  it('propose le morceau lié dans l’exercice sans ouvrir la fenêtre au rendu initial', () => {
    const html = renderToString(<ExercisesView data={data} selectedId="p3e2" onSelect={noop} onStatusChange={noop} onNoteChange={noop} onOpenSong={noop} />)
    expect(html).toContain('Morceaux liés')
    expect(html).toContain('linked-content-button')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('Voir la tablature dans une fenêtre')
    expect(html).not.toContain('role="dialog"')
    expect(songIdsForExercise('p3e2')).toEqual(['s14'])
  })

  it('renvoie de la fiche chanson vers les exercices associés', () => {
    const html = renderToString(
      <SongsView data={data} selectedId="s14" onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} onOpenExercise={noop} />
    )
    expect(html).toContain('Exercices liés')
    expect(html).toContain('Lire une tablature et compter les mesures')
    expect(html).toContain('Ouvrir l’exercice associé')
    expect(exerciseIdsForSong('s14')).toEqual(['p3e2', 'book-tabs', 'dummy-leaps'])
  })

  it('utilise aussi les liens pour les compléments sans dupliquer de tablature', () => {
    const html = renderToString(<ExercisesView data={data} selectedId="book-saints" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('When the Saints Go Marching In')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).not.toContain('role="dialog"')
    expect(songIdsForExercise('book-first')).toEqual(['s2', 's8'])
  })

  it('utilise les modifications enregistrées d’une chanson intégrée dans les liens', () => {
    const modified = normalizeBackup({ songOverrides: { s14: { title: 'Frère Jacques — ma version' } } })
    const html = renderToString(<ExercisesView data={modified} selectedId="p3e2" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('Frère Jacques — ma version')
  })
})
