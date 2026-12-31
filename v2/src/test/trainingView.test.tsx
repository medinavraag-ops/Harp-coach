import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ExercisesView } from '../components/ExercisesView'
import { BluesGridChallenge, MicroNoteChallenge, NoteFinderChallenge, PositionQuiz, TrainingView } from '../components/TrainingView'
import { normalizeBackup } from '../lib/backup'

const noop = () => undefined
const data = normalizeBackup({})
const clean = (html: string) => html.replace(/<!-- -->/g, '')

describe('affichage des entraînements interactifs', () => {
  it('présente les cinq défis et la première question de positions', () => {
    const html = clean(renderToString(<TrainingView />))
    expect(html).toContain('Positions')
    expect(html).toContain('Accords &amp; positions')
    expect(html).toContain('Accords I–IV–V')
    expect(html).toContain('Question 1 sur 48')
    expect(html).toContain('Grille de 12 mesures')
    expect(html).toContain('Notes &amp; bends')
    expect(html).toContain('Clavier 10 × 8')
    expect(html).toContain('Défi micro')
    expect(html).toContain('Sur un harmonica en Do, quelle tonalité utilises-tu en 1re position')
    expect(html).toContain('Score · 0/0')
    expect(html).toContain('correction immédiate')
  })

  it('prépare le quiz de positions avec quatre choix', () => {
    const html = renderToString(<PositionQuiz />)
    expect(html.match(/class="training-choice /g)).toHaveLength(4)
    expect(html).toContain('Question suivante')
    expect(html).toContain('Réinitialiser le score')
  })

  it('affiche douze mesures à compléter et les deux variantes', () => {
    const html = clean(renderToString(<BluesGridChallenge />))
    expect(html.match(/class="training-bar degree-/g)).toHaveLength(12)
    expect(html).toContain('Grille standard')
    expect(html).toContain('Variante Quick IV')
    expect(html).toContain('Vérifier ma grille')
    expect(html).toContain('Degrés disponibles : I · IV · V')
  })

  it('affiche les dix trous, le souffle et les quatre choix de bend', () => {
    const html = clean(renderToString(<NoteFinderChallenge />))
    expect(html.match(/<button type="button" class="(?:active)?" aria-pressed=/g)).toHaveLength(10)
    expect(html).toContain('Note demandée · toutes les octaves sont acceptées')
    expect(html).toContain('<strong>Do</strong>')
    expect(html).toContain('↑ Souffler')
    expect(html).toContain('↓ Aspirer')
    expect(html).toContain('Naturel')
    expect(html).toContain('−3')
    expect(html).toContain('Trou 4 aspiré · naturel')
    expect(html).toContain('Vérifier ma réponse')
  })

  it('prépare le défi micro sans audio ni accès au micro au rendu', () => {
    const html = renderToString(<MicroNoteChallenge />)
    expect(html).toContain('Activer le micro')
    expect(html).toContain('aucune prise enregistrée')
    expect(html).toContain('Trois analyses stables à ±35 cents')
    expect(html).toContain('Voir des fingerings possibles')
    expect(html).not.toContain('<audio')
  })

  it('isole Gelling et ouvre directement une leçon sélectionnée dans son onglet', () => {
    const program = renderToString(<ExercisesView data={data} selectedId={null} onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(program).toContain('Entraînement')
    expect(program).toContain('Peter Gelling')
    expect(program).toContain('Positions et langage blues')
    expect(program).toContain('Techniques avancées et chromatique')
    expect(program).not.toContain('Blues progressif en 10 leçons')

    const gelling = clean(renderToString(<ExercisesView data={data} selectedId="gelling-01" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />))
    expect(gelling).toContain('10 leçons progressives de Peter Gelling')
    expect(gelling).toContain('Blues progressif en 10 leçons')
    expect(gelling).toContain('12 mesures et call and response')
    expect(gelling).toContain('exercise-detail')
    expect(gelling).toContain('<span aria-hidden="true">10</span>Peter Gelling')
  })
})
