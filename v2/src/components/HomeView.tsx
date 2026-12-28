import { ALL_CONTENT_IDS, PHASES, SONGS } from '../data'
import { findNextExercise, getProgressStats } from '../lib/progress'
import type { View } from '../lib/navigation'
import type { AppData } from '../types'
import { StatusBadge } from './StatusPicker'

interface HomeViewProps {
  data: AppData
  onNavigate: (view: View) => void
  onOpenExercise: (id: string) => void
}

export function HomeView({ data, onNavigate, onOpenExercise }: HomeViewProps) {
  const stats = getProgressStats(data.progress, ALL_CONTENT_IDS)
  const next = findNextExercise(PHASES, data.progress)
  const firstName = data.settings.name.trim()

  return (
    <div className="view home-view">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow light">Ton carnet d’harmonica</span>
          <h2>{firstName ? `Bonjour ${firstName}` : 'Bonjour, prêt à jouer ?'}</h2>
          <p>Un exercice à la fois, à ton rythme. Ta progression reste sur cet appareil et tu peux l’exporter quand tu veux.</p>
          {next && (
            <button type="button" className="button hero-button" onClick={() => onOpenExercise(next.exercise.id)}>
              Reprendre : {next.exercise.title} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
        <div className="hero-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.percent} aria-label="Progression générale">
          <div className="progress-ring" style={{ '--progress': `${stats.percent * 3.6}deg` } as React.CSSProperties}>
            <div><strong>{stats.percent}<small>%</small></strong><span>du parcours</span></div>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Ta progression">
        <article className="stat-card"><span className="stat-icon green" aria-hidden="true">●</span><strong>{stats.mastered}</strong><span>maîtrisés</span><small>sur {stats.total} contenus</small></article>
        <article className="stat-card"><span className="stat-icon orange" aria-hidden="true">◐</span><strong>{stats.inProgress}</strong><span>en cours</span><small>continue comme ça</small></article>
        <article className="stat-card"><span className="stat-icon blue" aria-hidden="true">○</span><strong>{stats.total - stats.mastered - stats.inProgress}</strong><span>à découvrir</span><small>à ton rythme</small></article>
      </section>

      <div className="home-grid">
        <section className="content-card next-card">
          <div className="section-heading">
            <div><span className="eyebrow">Prochaine étape</span><h3>Ton prochain exercice</h3></div>
          </div>
          {next ? (
            <>
              <div className="next-exercise-icon" aria-hidden="true">{next.exercise.icon ?? '🎵'}</div>
              <span className="tag">{next.phase.subtitle} · {next.phase.niveau}</span>
              <h4>{next.exercise.title}</h4>
              <p>{next.exercise.why}</p>
              <div className="next-meta"><StatusBadge status={data.progress[next.exercise.id]?.status ?? 0} /><span>{next.exercise.tag}</span></div>
              <button type="button" className="button primary" onClick={() => onOpenExercise(next.exercise.id)}>Ouvrir l’exercice</button>
            </>
          ) : (
            <div className="empty-state"><strong>Parcours terminé, bravo !</strong><p>Tu peux revisiter les exercices ou choisir une chanson.</p></div>
          )}
        </section>

        <div className="quick-stack">
          <button type="button" className="quick-card" onClick={() => onNavigate('songs')}>
            <span className="quick-icon" aria-hidden="true">♪</span>
            <span><strong>Jouer un morceau</strong><small>{SONGS.length} chansons et tes créations</small></span>
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="quick-card" onClick={() => onNavigate('tools')}>
            <span className="quick-icon" aria-hidden="true">♩</span>
            <span><strong>Travailler le rythme</strong><small>Métronome et blues en 12 mesures</small></span>
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="quick-card" onClick={() => onNavigate('exercises')}>
            <span className="quick-icon" aria-hidden="true">↗</span>
            <span><strong>Voir tout le parcours</strong><small>{PHASES.length} phases progressives</small></span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <section className="backup-banner">
        <div><span className="eyebrow">Tes données t’appartiennent</span><h3>Un fichier pour passer d’un appareil à l’autre</h3><p>Exporte ta sauvegarde JSON et conserve-la dans ton dépôt GitHub privé. Aucun compte n’est nécessaire dans l’application.</p></div>
        <button type="button" className="button secondary" onClick={() => onNavigate('settings')}>Sauvegarder</button>
      </section>
    </div>
  )
}
