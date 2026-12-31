import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ExercisesView } from '../components/ExercisesView'
import { HomeView } from '../components/HomeView'
import { SettingsView } from '../components/SettingsView'
import { SongsView } from '../components/SongsView'
import { ToolsView } from '../components/ToolsView'
import { normalizeBackup } from '../lib/backup'

const data = normalizeBackup({
  progress: { p1e1: { status: 2, note: 'Note de test' }, s1: { status: 4 } },
  customSongs: [{ id: 'custom-1', title: 'Mon morceau', artist: 'Moi', tabs: [] }]
}, '2026-01-02T03:04:05.000Z')
const noop = () => undefined

describe('rendu des écrans', () => {
  it('affiche le tableau de bord et la prochaine étape', () => {
    const html = renderToString(<HomeView data={data} onNavigate={noop} onOpenExercise={noop} />)
    expect(html).toContain('Bonjour, prêt à jouer ?')
    expect(html).toContain('Main chaude')
    expect(html).toContain('progressbar')
  })

  it('affiche les exercices, les notes et les tablatures sans audio', () => {
    const html = renderToString(
      <ExercisesView data={data} selectedId="p1e1" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />
    )
    expect(html).toContain('Main chaude')
    expect(html).toContain('Note de test')
    expect(html).toContain('Improvisation')
    expect(html).not.toContain('<audio')
  })

  it('affiche les chansons intégrées et personnelles', () => {
    const html = renderToString(
      <SongsView data={data} selectedId={null} onSelect={noop} onStatusChange={noop} onAddSong={noop} onUpdateSong={noop} onDeleteSong={noop} />
    )
    expect(html).toContain('Mannish Boy')
    expect(html).toContain('Mon morceau')
    expect(html).not.toContain('<audio')
  })

  it('affiche les outils et les réglages de sauvegarde', () => {
    const tools = renderToString(<ToolsView data={data} onAddJamLink={noop} onDeleteJamLink={noop} />)
    expect(tools).not.toContain('metronome-card')
    expect(tools).toContain('métronome du bandeau')
    expect(tools).toContain('Blues en 12 mesures')
    const settings = renderToString(
      <SettingsView data={data} notice="Prêt" wakeLockStatus="active" onNameChange={noop} onWakeLockChange={noop} onExport={noop} onImport={noop} onImportLegacy={noop} onReset={noop} />
    )
    expect(settings).toContain('Sauvegarde JSON')
    expect(settings).toContain('Garder l’écran allumé')
    expect(settings).toContain('L’écran est maintenu allumé')
    expect(settings).toContain('dépôt <strong>privé</strong>')
    expect(settings).toContain('Version V2 · fonctionnement hors ligne')
    expect(settings).not.toContain('Version expérimentale')
  })
})
