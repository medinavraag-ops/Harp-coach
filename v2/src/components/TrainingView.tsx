import { useEffect, useRef, useState } from 'react'
import { bluesBarsForVariant, type BluesVariant } from '../lib/blues'
import { midiToNote, pitchClassToNote } from '../lib/harmonica'
import {
  DEGREES,
  NOTE_TARGETS,
  POSITION_QUESTIONS,
  advancePitchStability,
  findNoteSolutions,
  formatNoteAnswer,
  gradeBluesAnswers,
  judgeFrequency,
  judgeNoteAnswer,
  nextDegree,
  type Degree,
  type NoteAnswer,
  type NoteDirection,
  type NoteJudgment,
  type PositionQuestion
} from '../lib/training'
import { CHORD_QUESTIONS, THEORY_POSITION_QUESTIONS } from '../lib/theoryQuiz'
import { usePitchMonitor } from '../lib/usePitchMonitor'
import { HarmonicaKeyboardChallenge } from './HarmonicaKeyboardChallenge'

type TrainingSection = 'positions' | 'blues' | 'notes' | 'keyboard' | 'micro'

const sections: { id: TrainingSection; label: string; icon: string }[] = [
  { id: 'positions', label: 'Accords & positions', icon: '↻' },
  { id: 'blues', label: 'Grille de 12 mesures', icon: '12' },
  { id: 'notes', label: 'Notes & bends', icon: '♭' },
  { id: 'keyboard', label: 'Clavier 10 × 8', icon: '▦' },
  { id: 'micro', label: 'Défi micro', icon: '🎤' }
]

function SolutionList({ target }: { target: number }) {
  const solutions = findNoteSolutions(target).slice(0, 4)
  return (
    <ul className="training-solutions">
      {solutions.map(solution => (
        <li key={`${solution.midi}-${formatNoteAnswer(solution.answer)}`}>
          <strong>{formatNoteAnswer(solution.answer)}</strong>
          <span>{midiToNote(solution.midi)}</span>
        </li>
      ))}
    </ul>
  )
}

interface PositionQuizProps {
  questions?: PositionQuestion[]
  title?: string
  eyebrow?: string
}

export function PositionQuiz({ questions = POSITION_QUESTIONS, title = 'Quelle tonalité selon ton harmonica ?', eyebrow = 'Quiz à correction immédiate' }: PositionQuizProps) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(0)
  const question = questions[index]
  const correct = selected === question.answer

  const choose = (choice: string) => {
    if (selected !== null) return
    setSelected(choice)
    setAnswered(value => value + 1)
    if (choice === question.answer) setScore(value => value + 1)
  }

  const next = () => {
    setIndex(value => (value + 1) % questions.length)
    setSelected(null)
  }

  const reset = () => {
    setIndex(0)
    setSelected(null)
    setScore(0)
    setAnswered(0)
  }

  return (
    <section className="tool-card training-card" aria-labelledby="position-quiz-title">
      <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h3 id="position-quiz-title">{title}</h3></div><span className="training-score">Score · {score}/{answered}</span></div>
      <p>Choisis une réponse. L’appli indique tout de suite si elle est juste et te donne le repère à retenir.</p>
      <div className="training-progress"><span>Question {index + 1} sur {questions.length}</span><strong>{question.prompt}</strong></div>
      <div className="training-choice-grid">
        {question.choices.map(choice => {
          const state = selected === null ? '' : choice === question.answer ? 'correct' : choice === selected ? 'wrong' : ''
          return <button type="button" key={choice} className={`training-choice ${state}`} disabled={selected !== null} aria-pressed={selected === choice} onClick={() => choose(choice)}>{choice}</button>
        })}
      </div>
      {selected !== null && (
        <div className={`training-feedback ${correct ? 'correct' : 'wrong'}`} role="status">
          <strong>{correct ? 'Juste !' : `Pas tout à fait : la réponse est ${question.answer}.`}</strong>
          <p>{question.explanation}</p>
        </div>
      )}
      <div className="training-actions">
        <button type="button" className="button primary" onClick={next}>Question suivante →</button>
        <button type="button" className="button secondary" onClick={reset}>Réinitialiser le score</button>
      </div>
    </section>
  )
}

type TheoryQuizMode = 'positions' | 'chords'

export function TheoryQuiz({ initialMode = 'positions' }: { initialMode?: TheoryQuizMode }) {
  const [mode, setMode] = useState<TheoryQuizMode>(initialMode)
  const chords = mode === 'chords'
  return (
    <div className="theory-quiz">
      <div className="filter-chips" role="group" aria-label="Thème du quiz">
        <button type="button" className={!chords ? 'chip active' : 'chip'} aria-pressed={!chords} onClick={() => setMode('positions')}>Positions · {THEORY_POSITION_QUESTIONS.length}</button>
        <button type="button" className={chords ? 'chip active' : 'chip'} aria-pressed={chords} onClick={() => setMode('chords')}>Accords I–IV–V · {CHORD_QUESTIONS.length}</button>
      </div>
      {chords && <p className="info-note">Réponds avec les trois notes de l’accord majeur demandé. Les réponses décrivent la théorie des accords, pas uniquement les notes naturelles disponibles sans bend.</p>}
      <PositionQuiz key={mode} questions={chords ? CHORD_QUESTIONS : THEORY_POSITION_QUESTIONS} title={chords ? 'Quelles notes forment l’accord ?' : 'Tonalités, notes maisons et doigtés'} eyebrow={chords ? 'Accords I–IV–V · correction immédiate' : 'Positions · correction immédiate'} />
    </div>
  )
}

export function BluesGridChallenge() {
  const [variant, setVariant] = useState<BluesVariant>('standard')
  const [answers, setAnswers] = useState<(Degree | null)[]>(() => Array(12).fill(null))
  const [results, setResults] = useState<boolean[] | null>(null)
  const [message, setMessage] = useState('')
  const bars = bluesBarsForVariant(variant)
  const score = results?.filter(Boolean).length ?? 0

  const reset = (nextVariant = variant) => {
    setVariant(nextVariant)
    setAnswers(Array(12).fill(null))
    setResults(null)
    setMessage('')
  }

  const cycle = (index: number) => {
    setAnswers(current => current.map((answer, itemIndex) => itemIndex === index ? nextDegree(answer) : answer))
    setResults(null)
    setMessage('')
  }

  const verify = () => {
    if (answers.some(answer => answer === null)) {
      setResults(null)
      setMessage('Attribue I, IV ou V à chacune des 12 mesures avant de vérifier.')
      return
    }
    const nextResults = gradeBluesAnswers(answers, variant)
    const nextScore = nextResults.filter(Boolean).length
    setResults(nextResults)
    setMessage(nextScore === 12 ? 'Juste ! Tu as reconstruit toute la grille.' : `${nextScore}/12 : les cases rouges indiquent les mesures à corriger.`)
  }

  return (
    <section className="tool-card training-card" aria-labelledby="blues-challenge-title">
      <div className="section-heading"><div><span className="eyebrow">Construis puis vérifie</span><h3 id="blues-challenge-title">Retrouve les 12 mesures du blues</h3></div><span className="training-score">{results ? `Score · ${score}/12` : 'Blues en Sol'}</span></div>
      <p>Clique sur chaque mesure pour faire défiler <strong>?</strong>, <strong>I</strong>, <strong>IV</strong> et <strong>V</strong>, puis vérifie ta grille. Sur harmonica en Do, tu joues en 2e position.</p>
      <div className="filter-chips" role="group" aria-label="Variante de la grille à reconstruire">
        <button type="button" className={variant === 'standard' ? 'chip active' : 'chip'} aria-pressed={variant === 'standard'} onClick={() => reset('standard')}>Grille standard</button>
        <button type="button" className={variant === 'quick-iv' ? 'chip active' : 'chip'} aria-pressed={variant === 'quick-iv'} onClick={() => reset('quick-iv')}>Variante Quick IV</button>
      </div>
      <div className="training-blues-grid" aria-label="Grille de 12 mesures à compléter">
        {bars.map((bar, index) => {
          const answer = answers[index]
          const result = results?.[index]
          const state = result === undefined ? '' : result ? 'correct' : 'wrong'
          return (
            <button type="button" key={bar.n} className={`training-bar degree-${answer?.toLowerCase() ?? 'none'} ${state}`} aria-label={`Mesure ${bar.n} : ${answer ?? 'non définie'}. Cliquer pour changer.`} onClick={() => cycle(index)}>
              <span>{bar.n}</span>
              <strong>{answer ?? '?'}</strong>
              <small>{results ? `${result ? 'Juste' : 'Attendu'} · ${bar.degree} · ${bar.chord}` : 'Cliquer'}</small>
            </button>
          )
        })}
      </div>
      {message && <div className={`training-feedback ${results && score === 12 ? 'correct' : results ? 'wrong' : ''}`} role="status"><strong>{message}</strong></div>}
      <div className="training-actions">
        <button type="button" className="button primary" onClick={verify}>Vérifier ma grille</button>
        <button type="button" className="button secondary" onClick={() => reset()}>Effacer mes réponses</button>
      </div>
      <p className="info-note">Degrés disponibles : {DEGREES.join(' · ')}. En Quick IV, seule la mesure 2 change par rapport à la grille standard.</p>
    </section>
  )
}

export function NoteFinderChallenge() {
  const [targetIndex, setTargetIndex] = useState(0)
  const [answer, setAnswer] = useState<NoteAnswer>({ hole: 4, direction: 'd', bend: 0 })
  const [judgment, setJudgment] = useState<NoteJudgment | null>(null)
  const [firstAttemptDone, setFirstAttemptDone] = useState(false)
  const [score, setScore] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [showSolutions, setShowSolutions] = useState(false)
  const target = NOTE_TARGETS[targetIndex]
  const targetNote = pitchClassToNote(target)
  const solved = judgment?.kind === 'correct'

  const update = (next: NoteAnswer) => {
    setAnswer(next)
    setJudgment(null)
    setShowSolutions(false)
  }

  const verify = () => {
    if (solved) return
    const nextJudgment = judgeNoteAnswer(target, answer)
    setJudgment(nextJudgment)
    setAttempts(value => value + 1)
    if (!firstAttemptDone) {
      setFirstAttemptDone(true)
      if (nextJudgment.kind === 'correct') setScore(value => value + 1)
    }
  }

  const next = () => {
    setTargetIndex(value => (value + 1) % NOTE_TARGETS.length)
    setAnswer({ hole: 4, direction: 'd', bend: 0 })
    setJudgment(null)
    setFirstAttemptDone(false)
    setShowSolutions(false)
  }

  const reset = () => {
    setTargetIndex(0)
    setAnswer({ hole: 4, direction: 'd', bend: 0 })
    setJudgment(null)
    setFirstAttemptDone(false)
    setScore(0)
    setAttempts(0)
    setShowSolutions(false)
  }

  return (
    <section className="tool-card training-card" aria-labelledby="note-finder-title">
      <div className="section-heading"><div><span className="eyebrow">Harmonica diatonique en Do · Richter</span><h3 id="note-finder-title">Trouve la note avec le bon trou et le bon bend</h3></div><span className="training-score">1er essai · {score} · Total · {attempts}</span></div>
      <div className="training-target"><span>Note demandée · toutes les octaves sont acceptées</span><strong>{targetNote}</strong><small>Note {targetIndex + 1} sur {NOTE_TARGETS.length}</small></div>
      <div className="training-field-group"><span className="training-label">1. Choisis le trou</span><div className="training-hole-grid" role="group" aria-label="Trou de l’harmonica">{Array.from({ length: 10 }, (_, index) => index + 1).map(hole => <button type="button" key={hole} className={answer.hole === hole ? 'active' : ''} aria-pressed={answer.hole === hole} disabled={solved} onClick={() => update({ ...answer, hole })}>{hole}</button>)}</div></div>
      <div className="training-answer-grid">
        <div className="training-field-group"><span className="training-label">2. Souffle</span><div className="filter-chips" role="group" aria-label="Direction du souffle">{(['b', 'd'] as NoteDirection[]).map(direction => <button type="button" key={direction} className={answer.direction === direction ? 'chip active' : 'chip'} aria-pressed={answer.direction === direction} disabled={solved} onClick={() => update({ ...answer, direction })}>{direction === 'b' ? '↑ Souffler' : '↓ Aspirer'}</button>)}</div></div>
        <div className="training-field-group"><span className="training-label">3. Bend</span><div className="filter-chips" role="group" aria-label="Nombre de demi-tons du bend">{[0, 1, 2, 3].map(bend => <button type="button" key={bend} className={answer.bend === bend ? 'chip active' : 'chip'} aria-pressed={answer.bend === bend} disabled={solved} onClick={() => update({ ...answer, bend })}>{bend === 0 ? 'Naturel' : `−${bend}`}</button>)}</div></div>
      </div>
      <div className="training-selection" aria-live="polite"><strong>Ta réponse</strong><span>{formatNoteAnswer(answer)}</span></div>
      {judgment && (
        <div className={`training-feedback ${judgment.kind === 'correct' ? 'correct' : 'wrong'}`} role="status">
          <strong>{judgment.kind === 'correct' ? `Juste ! ${judgment.note} correspond à ${targetNote}.` : judgment.kind === 'invalid-bend' ? 'Ce bend n’existe pas sur ce trou en Richter standard.' : `Pas encore : ce réglage produit ${judgment.note}, pas ${targetNote}.`}</strong>
          <p>{judgment.kind === 'invalid-bend' ? `Maximum autorisé pour ce trou et ce souffle : ${judgment.maximum} demi-ton${judgment.maximum > 1 ? 's' : ''}. Choisis naturel ou un autre trou.` : judgment.kind === 'correct' ? `${formatNoteAnswer(answer)} est une solution valide. D’autres trous ou octaves peuvent également convenir.` : 'Modifie le trou, le souffle ou le bend, puis vérifie à nouveau. Tu peux aussi demander une solution.'}</p>
        </div>
      )}
      {judgment && !solved && <button type="button" className="button secondary" aria-expanded={showSolutions} onClick={() => setShowSolutions(value => !value)}>{showSolutions ? 'Masquer les solutions' : 'Montrer des solutions'}</button>}
      {showSolutions && <SolutionList target={target} />}
      <div className="training-actions">
        <button type="button" className="button primary" disabled={solved} onClick={verify}>Vérifier ma réponse</button>
        <button type="button" className="button secondary" onClick={next}>Note suivante →</button>
        <button type="button" className="button secondary" onClick={reset}>Réinitialiser</button>
      </div>
    </section>
  )
}

export function MicroNoteChallenge() {
  const { active, frequency, sample, error, start, stop } = usePitchMonitor()
  const [targetIndex, setTargetIndex] = useState(0)
  const [validated, setValidated] = useState(0)
  const [locked, setLocked] = useState(false)
  const stableRef = useRef(0)
  const target = NOTE_TARGETS[targetIndex]
  const targetNote = pitchClassToNote(target)
  const judgment = judgeFrequency(frequency, target)

  useEffect(() => {
    stableRef.current = 0
    setLocked(false)
  }, [targetIndex])

  useEffect(() => {
    if (!active || locked) {
      stableRef.current = 0
      return
    }
    const stability = advancePitchStability(stableRef.current, frequency, target)
    stableRef.current = stability.streak
    if (stability.validated) {
      setLocked(true)
      setValidated(value => value + 1)
    }
  }, [active, frequency, locked, sample, target])

  const next = () => {
    stableRef.current = 0
    setLocked(false)
    setTargetIndex(value => (value + 1) % NOTE_TARGETS.length)
  }

  const reset = () => {
    stableRef.current = 0
    setLocked(false)
    setValidated(0)
    setTargetIndex(0)
  }

  const feedback = !active
    ? 'Active le micro, puis joue la note demandée sur ton harmonica.'
    : locked
      ? `Juste ! ${targetNote} est reconnue de façon stable.`
      : judgment.kind === 'silence'
        ? 'Je n’entends pas encore de note assez claire.'
        : judgment.kind === 'correct'
          ? `Bonne hauteur… maintiens-la encore un instant (${stableRef.current}/3).`
          : judgment.kind === 'close'
            ? `Presque : tu es sur ${judgment.detectedNote}, mais la justesse n’est pas encore assez précise (${judgment.cents && judgment.cents > 0 ? '+' : ''}${judgment.cents ?? 0} cents).`
            : `Pas encore : j’entends ${judgment.detectedNote ?? 'une note incertaine'}, alors que la cible est ${targetNote}.`

  return (
    <section className="tool-card training-card" aria-labelledby="micro-challenge-title">
      <div className="section-heading"><div><span className="eyebrow">Écoute locale · aucune prise enregistrée</span><h3 id="micro-challenge-title">Joue la note et laisse l’appli te répondre</h3></div><span className="training-score">Validées · {validated}</span></div>
      <p>Sur un harmonica diatonique en Do, joue n’importe quelle octave de la note proposée. Trois analyses stables à ±35 cents sont nécessaires pour valider.</p>
      <div className="training-target micro"><span>Note à jouer</span><strong>{targetNote}</strong><small>Note {targetIndex + 1} sur {NOTE_TARGETS.length}</small></div>
      <div className="pitch-display"><strong>{judgment.detectedNote ?? '—'}</strong><span>{frequency === null ? 'En attente d’une note' : `${frequency.toFixed(1)} Hz`}</span></div>
      <div className={`training-feedback ${locked ? 'correct' : judgment.kind === 'wrong' ? 'wrong' : ''}`}><strong>{feedback}</strong></div>
      {locked && <p className="sr-only" role="status">Bonne réponse, note {targetNote} validée.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="training-actions">
        <button type="button" className={active ? 'button stop' : 'button primary'} aria-pressed={active} onClick={active ? stop : start}>{active ? '■ Arrêter le micro' : '🎤 Activer le micro'}</button>
        <button type="button" className="button secondary" onClick={next}>Note suivante →</button>
        <button type="button" className="button secondary" onClick={reset}>Réinitialiser</button>
      </div>
      <details className="training-hint"><summary>Besoin d’un indice ? Voir des fingerings possibles</summary><SolutionList target={target} /></details>
      <p className="info-note">Le micro analyse le son sur ton appareil et ne l’enregistre pas. Le résultat dépend du micro, du bruit ambiant et de la justesse de l’harmonica : valide ce défi sur ton instrument physique. Pour travailler un bend précis au cent près, utilise aussi Outils → Notes & bends.</p>
    </section>
  )
}

export function TrainingView() {
  const [section, setSection] = useState<TrainingSection>('positions')
  return (
    <div className="training-view">
      <div className="info-note"><strong>Entraînement interactif :</strong> choisis ta réponse ou joue au micro, puis reçois une correction immédiate. Les scores sont indicatifs et réinitialisés au rechargement ; le suivi des exercices du programme reste séparé.</div>
      <nav className="tool-tabs training-tabs" aria-label="Types de défis interactifs">
        {sections.map(item => <button type="button" key={item.id} className={section === item.id ? 'tool-tab active' : 'tool-tab'} aria-pressed={section === item.id} onClick={() => setSection(item.id)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}
      </nav>
      {section === 'positions' && <TheoryQuiz />}
      {section === 'blues' && <BluesGridChallenge />}
      {section === 'notes' && <NoteFinderChallenge />}
      {section === 'keyboard' && <HarmonicaKeyboardChallenge />}
      {section === 'micro' && <MicroNoteChallenge />}
    </div>
  )
}
