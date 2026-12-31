import { useCallback, useEffect, useState } from 'react'
import { ExercisesView } from './components/ExercisesView'
import { HomeView } from './components/HomeView'
import { Logo } from './components/Logo'
import { Metronome } from './components/Metronome'
import { SettingsView } from './components/SettingsView'
import { SongsView } from './components/SongsView'
import { ToolsView } from './components/ToolsView'
import { WakeLockButton } from './components/WakeLockButton'
import { parseBackup, serializeBackup } from './lib/backup'
import { hashForView, viewFromHash, type View } from './lib/navigation'
import { clearRecordings } from './lib/recordings'
import { clearData, loadData, readLegacyData, saveData } from './lib/storage'
import { updateSongInData } from './lib/songs'
import { useScreenWakeLock } from './lib/wakeLock'
import type { AppData, JamLink, Song } from './types'

const navigation: { id: View; label: string; icon: string }[] = [
  { id: 'home', label: 'Accueil', icon: '⌂' },
  { id: 'exercises', label: 'Exercices', icon: '↗' },
  { id: 'songs', label: 'Chansons', icon: '♪' },
  { id: 'tools', label: 'Outils', icon: '♩' },
  { id: 'settings', label: 'Réglages', icon: '⚙' }
]

const titles: Record<View, string> = {
  home: 'Accueil',
  exercises: 'Exercices',
  songs: 'Chansons',
  tools: 'Outils de pratique',
  settings: 'Réglages et sauvegarde'
}

export default function App() {
  const [data, setData] = useState<AppData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [view, setView] = useState<View>(() => viewFromHash(window.location.hash))
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null)
  const [selectedSong, setSelectedSong] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [online, setOnline] = useState(() => navigator.onLine)
  const wakeLockStatus = useScreenWakeLock(data?.settings.wakeLock ?? false)

  useEffect(() => {
    let active = true
    loadData()
      .then(stored => { if (active) setData(stored) })
      .catch(reason => {
        if (active) setLoadError(reason instanceof Error ? reason.message : 'Impossible de charger les données locales.')
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!data) return
    const timer = window.setTimeout(() => {
      saveData(data).catch(() => setNotice('Le stockage local est indisponible. Exporte ta sauvegarde pour ne rien perdre.'))
    }, 120)
    return () => window.clearTimeout(timer)
  }, [data])

  useEffect(() => {
    const changeView = () => setView(viewFromHash(window.location.hash))
    const changeOnline = () => setOnline(navigator.onLine)
    window.addEventListener('hashchange', changeView)
    window.addEventListener('online', changeOnline)
    window.addEventListener('offline', changeOnline)
    return () => {
      window.removeEventListener('hashchange', changeView)
      window.removeEventListener('online', changeOnline)
      window.removeEventListener('offline', changeOnline)
    }
  }, [])

  useEffect(() => {
    document.title = `${titles[view]} · HarpCoach V2 Vibe`
    window.scrollTo({ top: 0 })
  }, [view])

  const commit = useCallback((update: (current: AppData) => AppData) => {
    setData(current => {
      if (!current) return current
      return { ...update(current), updatedAt: new Date().toISOString() }
    })
  }, [])

  const navigate = useCallback((next: View) => {
    window.location.hash = hashForView(next)
    setView(next)
    setSelectedExercise(null)
    setSelectedSong(null)
    setNotice('')
  }, [])

  const openExercise = (id: string) => {
    navigate('exercises')
    setSelectedExercise(id)
  }

  const openSong = (id: string) => {
    navigate('songs')
    setSelectedSong(id)
  }

  const updateStatus = (id: string, status: number) => {
    commit(current => ({
      ...current,
      progress: {
        ...current.progress,
        [id]: { ...current.progress[id], status }
      }
    }))
  }

  const updateNote = (id: string, note: string) => {
    commit(current => ({
      ...current,
      progress: {
        ...current.progress,
        [id]: { ...current.progress[id], status: current.progress[id]?.status ?? 0, note }
      }
    }))
  }

  const updateMetronomeBpm = (metronomeBpm: number) => {
    commit(current => ({ ...current, settings: { ...current.settings, metronomeBpm } }))
  }

  const exportBackup = () => {
    if (!data) return
    const blob = new Blob([serializeBackup(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `harpcoach-v2-vibe-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Sauvegarde exportée. Ajoute ce fichier à ton dépôt GitHub privé.')
  }

  const importBackup = async (file: File) => {
    if (!data) return
    try {
      const imported = parseBackup(await file.text())
      if (Object.keys(data.progress).length > 0 && !window.confirm('Importer ce fichier remplacera les données V2 actuelles sur cet appareil. Continuer ?')) return
      commit(() => imported)
      setNotice(`Sauvegarde « ${file.name} » importée avec succès.`)
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : 'Importation impossible.')
    }
  }

  const importLegacy = () => {
    const legacy = readLegacyData()
    if (!legacy) {
      setNotice('Aucune donnée V1 n’a été trouvée dans ce navigateur.')
      return
    }
    if (!window.confirm('Remplacer les données V2 actuelles par les données V1 de ce navigateur ?')) return
    commit(() => legacy)
    setNotice('Les données V1 ont été importées. La V1 n’a pas été modifiée.')
  }

  const reset = async () => {
    if (!window.confirm('Effacer toutes les données V2 et les enregistrements audio de cet appareil ? Exporte le JSON et télécharge tes prises avant si nécessaire.')) return
    const recordingsCleared = await clearRecordings().then(() => true).catch(() => false)
    const empty = await clearData()
    setData(empty)
    setNotice(recordingsCleared
      ? 'La V2 et ses enregistrements audio ont été réinitialisés. La V1 et ses données sont intactes.'
      : 'La V2 a été réinitialisée, mais les enregistrements audio n’ont pas pu être effacés. La V1 et ses données sont intactes.')
  }

  const addSong = (song: Song) => {
    commit(current => ({ ...current, customSongs: [...current.customSongs, song] }))
  }

  const updateSong = (id: string, updates: Partial<Song>) => {
    commit(current => updateSongInData(current, id, updates))
  }

  const deleteSong = (id: string) => {
    commit(current => ({ ...current, customSongs: current.customSongs.filter(song => song.id !== id) }))
  }

  const addJamLink = (link: JamLink) => {
    commit(current => ({ ...current, jamLinks: [...current.jamLinks, link] }))
  }

  const deleteJamLink = (id: string) => {
    commit(current => ({ ...current, jamLinks: current.jamLinks.filter(link => link.id !== id) }))
  }

  if (loadError) {
    return (
      <main className="loading-screen">
        <Logo size={64} />
        <h1>Stockage indisponible</h1>
        <p>{loadError}</p>
        <button type="button" className="button primary" onClick={() => window.location.reload()}>Réessayer</button>
      </main>
    )
  }

  if (!data) {
    return <main className="loading-screen"><Logo size={64} /><strong>HarpCoach V2 Vibe</strong><span>Ouverture de ton carnet…</span></main>
  }

  return (
    <>
      <a
        className="skip-link"
        href={hashForView(view)}
        onClick={event => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        Aller au contenu
      </a>
      <header className="app-header">
        <a className="brand" href="#/" onClick={event => { event.preventDefault(); navigate('home') }} aria-label="HarpCoach V2 Vibe, accueil">
          <Logo />
          <span><strong>HarpCoach</strong><small>V2 Vibe</small></span>
        </a>
        <div className="header-actions">
          <Metronome
            header
            initialBpm={data.settings.metronomeBpm}
            title="Métronome global"
            onBpmChange={updateMetronomeBpm}
          />
          <WakeLockButton
            enabled={data.settings.wakeLock}
            status={wakeLockStatus}
            onChange={wakeLock => commit(current => ({ ...current, settings: { ...current.settings, wakeLock } }))}
          />
          <span className={online ? 'connection online' : 'connection offline'}><span aria-hidden="true" />{online ? 'En ligne' : 'Hors ligne'}</span>
          <span className="beta-badge">Version V2</span>
          <a className="v1-link" href="../">Ouvrir la V1 <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <div className="app-shell">
        <aside className="sidebar">
          <nav className="main-nav" aria-label="Navigation principale">
            {navigation.map(item => (
              <a
                key={item.id}
                href={hashForView(item.id)}
                className={view === item.id ? 'nav-item active' : 'nav-item'}
                aria-current={view === item.id ? 'page' : undefined}
                onClick={event => { event.preventDefault(); navigate(item.id) }}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
          <div className="sidebar-note"><Logo size={32} /><p>Ta V1 reste disponible et inchangée.</p><a href="../">Retour à la V1</a></div>
        </aside>

        <main className="app-main" id="main-content" tabIndex={-1}>
          {view === 'home' && <HomeView data={data} onNavigate={navigate} onOpenExercise={openExercise} />}
          {view === 'exercises' && (
            <ExercisesView
              data={data}
              selectedId={selectedExercise}
              onSelect={setSelectedExercise}
              onStatusChange={updateStatus}
              onNoteChange={updateNote}
              onOpenSong={openSong}
            />
          )}
          {view === 'songs' && (
            <SongsView
              data={data}
              selectedId={selectedSong}
              onSelect={setSelectedSong}
              onStatusChange={updateStatus}
              onAddSong={addSong}
              onUpdateSong={updateSong}
              onDeleteSong={deleteSong}
              onOpenExercise={openExercise}
            />
          )}
          {view === 'tools' && (
            <ToolsView
              data={data}
              onAddJamLink={addJamLink}
              onDeleteJamLink={deleteJamLink}
              onMetronomeBpmChange={updateMetronomeBpm}
            />
          )}
          {view === 'settings' && (
            <SettingsView
              data={data}
              notice={notice}
              wakeLockStatus={wakeLockStatus}
              onNameChange={name => commit(current => ({ ...current, settings: { ...current.settings, name } }))}
              onWakeLockChange={wakeLock => commit(current => ({ ...current, settings: { ...current.settings, wakeLock } }))}
              onExport={exportBackup}
              onImport={importBackup}
              onImportLegacy={importLegacy}
              onReset={reset}
            />
          )}
          <footer className="app-footer">HarpCoach V2 Vibe · Données locales · Export JSON compatible V1</footer>
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Navigation mobile">
        {navigation.map(item => (
          <a
            key={item.id}
            href={hashForView(item.id)}
            className={view === item.id ? 'mobile-nav-item active' : 'mobile-nav-item'}
            aria-current={view === item.id ? 'page' : undefined}
            onClick={event => { event.preventDefault(); navigate(item.id) }}
          >
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.label}</small>
          </a>
        ))}
      </nav>
    </>
  )
}
