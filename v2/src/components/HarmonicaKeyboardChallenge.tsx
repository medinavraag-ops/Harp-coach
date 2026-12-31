import { useState } from 'react'
import { DEFAULT_HARMONICA_KEY, HARMONICA_KEYS, KEYBOARD_EXERCISES, type KeyboardRow } from '../data/keyboardContent'
import { getHarmonicaKey, getKeyboardCell, judgeKeyboardCell, keyboardTargetNotes } from '../lib/keyboard'
import { HarmonicaKeyboardTable, type KeyboardCellFeedback } from './HarmonicaKeyboard'

export function HarmonicaKeyboardChallenge() {
  const [keyName, setKeyName] = useState(DEFAULT_HARMONICA_KEY)
  const [exerciseId, setExerciseId] = useState(KEYBOARD_EXERCISES[0].id)
  const [step, setStep] = useState(0)
  const [accepted, setAccepted] = useState<string[]>([])
  const [lastCell, setLastCell] = useState<KeyboardCellFeedback | null>(null)
  const [message, setMessage] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [errors, setErrors] = useState(0)
  const key = getHarmonicaKey(keyName)
  const exercise = KEYBOARD_EXERCISES.find(item => item.id === exerciseId) ?? KEYBOARD_EXERCISES[0]
  const targets = keyboardTargetNotes(exercise, key)
  const complete = step >= exercise.offsets.length

  const reset = (nextKey = keyName, nextExercise = exerciseId) => {
    setKeyName(nextKey)
    setExerciseId(nextExercise)
    setStep(0)
    setAccepted([])
    setLastCell(null)
    setMessage('')
    setAttempts(0)
    setErrors(0)
  }

  const nextExercise = () => {
    const index = KEYBOARD_EXERCISES.findIndex(item => item.id === exercise.id)
    const next = KEYBOARD_EXERCISES[(index + 1) % KEYBOARD_EXERCISES.length]
    reset(keyName, next.id)
  }

  const choose = (row: KeyboardRow, hole: number) => {
    if (complete) return
    const cell = getKeyboardCell(key, row, hole)
    const judgment = judgeKeyboardCell(key, exercise.offsets[step], row, hole)
    setAttempts(value => value + 1)
    setLastCell({ id: cell.id, kind: judgment.kind })
    if (judgment.kind === 'correct') {
      const nextStep = step + 1
      setAccepted(current => [...current, cell.id])
      setStep(nextStep)
      setMessage(nextStep >= exercise.offsets.length
        ? errors === 0 ? 'Juste ! Phrase réussie du premier coup, sans erreur.' : `Juste ! Phrase terminée avec ${errors} erreur${errors > 1 ? 's' : ''}. Tu peux la recommencer pour viser le sans-faute.`
        : `Juste : ${judgment.note} avec le trou ${hole} ${row.label}. Prochaine note : ${targets[nextStep]}.`)
      return
    }
    setErrors(value => value + 1)
    setMessage(judgment.kind === 'invalid-bend'
      ? `Pas possible : ${row.label} sur le trou ${hole} dépasse la limite Richter de ${judgment.maximum} demi-ton${judgment.maximum > 1 ? 's' : ''} pour ce souffle. Choisis une autre case.`
      : `Pas encore : cette case produit ${judgment.note}, alors que la note attendue est ${targets[step]}. Toutes les octaves sont acceptées, réessaie.`)
  }

  return (
    <section className="tool-card training-card keyboard-challenge" aria-labelledby="keyboard-challenge-title">
      <div className="section-heading"><div><span className="eyebrow">10 trous · 8 lignes · correction immédiate</span><h3 id="keyboard-challenge-title">Place les notes sur l’harmonica</h3></div><span className="training-score">Essais · {attempts} · Erreurs · {errors}</span></div>
      <p>Suis la phrase proposée en cliquant les cases vides. Après chaque clic, l’appli révèle la note et te dit immédiatement si elle est juste. Toutes les octaves sont acceptées.</p>
      <div className="keyboard-controls">
        <label className="field"><span>Tonalité de l’harmonica</span><select value={keyName} onChange={event => reset(event.target.value, exerciseId)}>{HARMONICA_KEYS.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
        <label className="field"><span>Phrase à travailler</span><select value={exerciseId} onChange={event => reset(keyName, event.target.value)}>{KEYBOARD_EXERCISES.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      </div>
      <div className="keyboard-target" aria-live="polite">
        <span>Harmonica en {key.name} · {exercise.title}</span>
        <div className="keyboard-target-notes">{targets.map((note, index) => <span key={`${note}-${index}`} className={index < step ? 'done' : index === step && !complete ? 'current' : ''}>{note}{index < step ? ' ✓' : ''}</span>)}</div>
        <p>{exercise.description}</p>
        <strong>{complete ? 'Phrase terminée : toutes les notes sont justes !' : `Note ${step + 1} sur ${targets.length} : joue ${targets[step]}`}</strong>
      </div>
      <p className="keyboard-legend"><strong>À toi de remplir la grille :</strong> les cases sont vides au départ. Les 3 lignes du haut sont les bends soufflés, les 2 du milieu les notes naturelles et les 3 du bas les bends aspirés. Clique une case pour révéler sa note et recevoir la correction.</p>
      <HarmonicaKeyboardTable harmonicaKey={key} showNotes={false} accepted={accepted} lastCell={lastCell} disabled={complete} onCellClick={choose} />
      <div className={`training-feedback ${lastCell?.kind === 'correct' ? 'correct' : lastCell ? 'wrong' : ''}`} role="status"><strong>{message || `À toi de jouer : trouve ${targets[0]} pour commencer.`}</strong></div>
      <div className="training-actions">
        <button type="button" className="button secondary" onClick={() => reset()}>Recommencer</button>
        <button type="button" className="button primary" onClick={nextExercise}>Exercice suivant →</button>
      </div>
      <details className="training-hint"><summary>Voir un indice de fingering</summary><p>{exercise.hint}</p></details>
      <p className="info-note">Les hauteurs et les phrases sont transposées pour l’harmonica en {key.name}. Seuls les bends standard de l’accordage Richter sont évalués, pas les overblows ou overdraws.</p>
    </section>
  )
}
