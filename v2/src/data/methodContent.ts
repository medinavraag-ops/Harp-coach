import type { Direction, Exercise, Phase, Song, Tab, TabNote } from '../types'
import { BLUES_SCALES, scaleTab } from './scaleContent'

export const METHOD_REFERENCES = {
  dummies: 'Harmonica For Dummies, 2e édition, Winslow Yerxa — chapitre 5',
  blues: 'Teach Yourself Blues Harmonica — 10 Easy Lessons, Peter Gelling'
}

function note(h: number | number[], d: Direction, b?: number, beats?: number): TabNote {
  return { h, d, ...(b ? { b } : {}), ...(beats ? { beats } : {}) }
}

const blow = (h: number | number[], beats?: number) => note(h, 'b', undefined, beats)
const draw = (h: number | number[], beats?: number) => note(h, 'd', undefined, beats)
const bendDraw = (h: number, b: number) => note(h, 'bd', b)
const bar = (): TabNote => ({ sep: true })
const gliss = (): TabNote => ({ gliss: true })

function tab(label: string, notes: TabNote[], hint: string): Tab {
  return { label, notes, hint }
}

function measures(notes: TabNote[]): TabNote[] {
  return notes.flatMap(item => [item, bar()])
}

function repeated(item: TabNote, count: number): TabNote[] {
  return Array.from({ length: count }, () => ({ ...item }))
}

function exercise(id: string, title: string, icon: string, tag: string, why: string, steps: string[], tabs?: Tab[]): Exercise {
  return { id, title, icon, tag, why, steps, ...(tabs ? { tabs } : {}) }
}

export const METHOD_PHASES: Phase[] = [
  {
    id: 'method-dummies',
    num: '+',
    title: 'Mélodies et déplacements',
    subtitle: 'Harmonica For Dummies · chapitre 5',
    niveau: 'Débutant',
    color: '#2a7a52',
    bg: '#e8f5ee',
    badge: 'PDF analysé',
    exercises: [
      exercise(
        'dummy-middle',
        'Glisser dans le registre médium',
        '↔',
        'Chapitre 5 · exercice original',
        'Un travail original des notes voisines et des changements de souffle avant d’aborder les mélodies traditionnelles liées.',
        [
          'Joue les notes liées en gardant un seul souffle lorsque la direction ne change pas.',
          'Ouvre Good Night, Ladies ou Michael, Row the Boat Ashore et repère les glissements dans le registre médium.',
          'Termine chaque phrase sur le Do du trou 4 soufflé, sans accélérer.'
        ],
        [
          tab('Glissando soufflé original', [blow(4), blow(5), blow(6), blow(5), blow(4)], 'Do–Mi–Sol–Mi–Do en conservant le même souffle.'),
          tab('Descente en notes voisines', [draw(5), blow(5), draw(4), blow(4, 2)], 'Fa–Mi–Ré–Do avec un changement de direction à chaque note.')
        ]
      ),
      exercise(
        'dummy-leaps',
        'Réussir ses premiers sauts de trous',
        '↗',
        'Chapitre 5 · exercice original',
        'Un exercice original pour viser un trou distant tout en réduisant le bruit des notes intermédiaires.',
        [
          'Pars de la première note, réduis le volume pendant le trajet et arrive nettement sur la note cible.',
          'Si le changement de souffle est incertain, change de direction avant de glisser vers la cible.',
          'Ouvre Twinkle, Twinkle, Little Star ou Frère Jacques et isole un seul saut avant de rejouer la phrase.'
        ],
        [
          tab('Saut Do–Sol sans interruption', [blow(4), gliss(), blow(6), blow(4)], 'Le symbole ↝ indique le trajet ; ne joue pas fort pendant le glissé.'),
          tab('Saut avec changement de souffle', [blow(6), gliss(), draw(4), blow(4, 2)], 'Sol vers Ré aspiré puis retour au Do soufflé.')
        ]
      ),
      exercise(
        'dummy-high',
        'Laisser flotter le registre aigu',
        '◐',
        'Chapitre 5 · exercice original',
        'Un exercice original de détente et de précision pour aborder les trous 7 à 10 sans forcer le souffle.',
        [
          'Garde les lèvres et la gorge détendues : les trous aigus ne demandent pas plus de force.',
          'Joue chaque groupe dans la même direction avant de changer de souffle, à volume modéré.',
          'Ouvre House of the Rising Sun ou Amazing Grace et isole les passages qui montent dans l’aigu.'
        ],
        [
          tab('Groupes originales dans l’aigu', [blow(7), draw(8), blow(8), draw(9), bar(), blow(9), draw(10), blow(10)], 'Do–Ré–Mi–Fa puis Sol–La–Do, sans bend et sans pincer les lèvres.')
        ]
      ),
      exercise(
        'dummy-phrases',
        'Apprendre un morceau par phrases',
        '♪',
        'Chapitre 5 · exercice original',
        'Une méthode originale de découpage pour mémoriser un morceau sans chercher à tout jouer d’une traite.',
        [
          'Choisis un morceau lié et joue uniquement sa première phrase jusqu’à la reconnaître sans hésiter.',
          'Ajoute la phrase suivante, puis replace les deux dans leur ordre en gardant le tempo.',
          'Compare ton découpage avec les groupes de notes de l’exercice et note les passages à retravailler.'
        ],
        [
          tab('Découpage original en deux groupes', [blow(4), draw(4), blow(5), draw(5), bar(), blow(5), draw(5), blow(4), draw(4)], 'Quatre positions par groupe ; ce support sert au comptage, pas à une mélodie imposée.')
        ]
      )
    ]
  },
  {
    id: 'method-blues',
    num: '+',
    title: 'Blues progressif en 10 leçons',
    subtitle: 'Peter Gelling · exercices originaux',
    niveau: 'Intermédiaire',
    color: '#8a4a98',
    bg: '#f8eef8',
    badge: 'PDF analysé',
    exercises: [
      exercise(
        'gelling-01',
        '12 mesures et call and response',
        '12',
        'Leçon 1 · exercice original',
        'Une grille originale pour comprendre la forme de 12 mesures et laisser des espaces de réponse entre les phrases.',
        [
          'Joue une racine par mesure en suivant les degrés I, IV et V affichés dans Outils.',
          'Joue les mesures 1–2 puis laisse les mesures 3–4 libres pour imaginer une réponse.',
          'Compare une note tenue quatre temps, une note tenue deux temps, puis deux notes d’un temps.',
          'Alterne ensuite une phrase courte et un silence sur toute la grille, sans jouer en continu.'
        ],
        [
          tab('Racines originales de la grille standard', measures([draw(2), draw(2), draw(2), draw(2), blow(4), blow(4), draw(2), draw(2), draw(4), blow(4), draw(2), draw(4)]), 'Sol–Sol–Sol–Sol–Do–Do–Sol–Sol–Ré–Do–Sol–Ré : une racine par mesure.'),
          tab('Durées originales', [draw(2, 4), bar(), draw(2, 2), bar(), draw(2), draw(2)], 'Une note de quatre temps, une de deux temps, puis deux notes d’un temps.'),
        ]
      ),
      exercise(
        'gelling-02',
        'Trouver le cross harp et les notes Sol',
        '2',
        'Leçon 2 · exercice original',
        'Un repérage original de la 2e position et de la gamme mixolydienne de Sol sur harmonica en Do.',
        [
          'Retrouve les quatre Sol naturels puis joue la gamme en nommant chaque degré.',
          'Insiste sur le Fa naturel, septième degré abaissé qui distingue le mixolydien du majeur.',
          'Improvise avec Sol, Si et Ré sur un backing track en Sol.'
        ],
        [
          tab('Les quatre Sol naturels', [draw(2), blow(3), blow(6), blow(9)], 'Trous 2 aspiré, 3 soufflé, 6 soufflé et 9 soufflé : le même nom de note à plusieurs octaves.'),
          tab('Gamme de Sol mixolydien', [draw(2), bendDraw(3, 2), draw(3), blow(4), draw(4), blow(5), draw(5), blow(6)], 'Sol–La–Si–Do–Ré–Mi–Fa–Sol ; le La grave vient du bend de deux demi-tons du trou 3.')
        ]
      ),
      exercise(
        'gelling-03',
        'Croches, silences et riffs',
        '♪',
        'Leçon 3 · exercice original',
        'Un support de comptage original pour placer les croches et les silences avant de construire un riff de deux mesures.',
        [
          'Compte « 1 et 2 et 3 et 4 et » en tapant du pied, sans jouer.',
          'Dans un premier passage, joue les positions 1, 3, 5 et 7 et compte les autres comme des silences ; inverse ensuite.',
          'Répète ce motif deux mesures puis déplace-le sur deux autres notes pour créer un call and response.'
        ],
        [
          tab('Support de comptage — ne pas tout jouer', [...repeated(draw(2), 8), bar(), ...repeated(draw(2), 8)], 'Huit positions par mesure : joue 1, 3, 5 et 7, puis compte les « et » comme des silences avant d’inverser.')
        ]
      ),
      exercise(
        'gelling-04',
        'Accords rythmiques et double tonguing',
        '▦',
        'Leçon 4 · exercice original',
        'Un rythme d’accords original pour coordonner les attaques de langue, les accents et le double tonguing.',
        [
          'Joue l’alternance d’accords lentement en marquant les temps 2 et 4.',
          'Détache les notes avec « ta-ka » sans interrompre le flux d’air.',
          'Compare ce mouvement avec le riff lié, puis ajoute un wah des mains sur les notes longues.'
        ],
        [
          tab('Train rythmique original', [draw([1, 2, 3]), blow([1, 2, 3]), draw([1, 2, 3]), blow([1, 2, 3])], 'Quatre accords ; garde les attaques régulières avant d’augmenter le tempo.')
        ]
      ),
      exercise(
        'gelling-05',
        'Triolets et swing',
        '3',
        'Leçon 5 · exercice original',
        'Un exercice original pour sentir la division en trois puis ne jouer que la première et la troisième position du swing.',
        [
          'Compte chaque groupe avec « 1 et la, 2 et la » sans précipiter la troisième position.',
          'Joue uniquement les positions 1 et 3 de chaque triolet pour obtenir le swing.',
          'Garde ce placement sur deux mesures puis varie seulement la dernière note.',
          'Termine par un sifflet de train en associant le wah des mains et le « wah wah » de la bouche.'
        ],
        [
          tab('Deux triolets de travail', [draw(2), draw(3), draw(4), bar(), draw(2), draw(3), draw(4)], 'Trois positions par groupe ; pour le swing, joue 1 et 3 et laisse 2 silencieux.'),
          tab('Sifflet de train original', [blow(6, 4), bar(), blow(6, 4)], 'Tiens le Sol avec un wah régulier, puis marque une pause avant de recommencer.'),
        ]
      ),
      exercise(
        'gelling-06',
        'Shuffle et glissandos',
        '∿',
        'Leçon 6 · exercice original',
        'Une phrase originale pour relier le shuffle, les glissandos et les variations de fins de phrase.',
        [
          'Installe un flux régulier de croches swinguées sur une seule note.',
          'Ajoute les glissandos en conservant le souffle et sans accélérer le tempo.',
          'Reprends la phrase trois fois puis change uniquement sa conclusion, comme dans les variations liées.'
        ],
        [
          tab('Phrase shuffle originale', [draw(2), gliss(), draw(3), draw(4), gliss(), draw(2), draw(3), draw(2)], 'Le shuffle reste régulier pendant les glissandos ; termine sur Sol pour entendre la résolution.')
        ]
      ),
      exercise(
        'gelling-07',
        'Bends et notes d’appui',
        '♭',
        'Leçon 7 · exercice original',
        'Un travail original des bends et des grace notes, avec les limites réelles de l’accordage Richter.',
        [
          'Commence par le bend du trou 4 aspiré, puis travaille les trous 2 et 3 sans forcer.',
          'Essaie d’atterrir directement sur la note bendue avant de la relâcher.',
          'Ne cherche pas de bend sur le 5 aspiré : il n’existe pas en accordage Richter standard.',
          'Termine par des notes staccato puis un trille rapide entre deux trous voisins, sans tendre la mâchoire.'
        ],
        [
          tab('Bend du trou 4', [draw(4), bendDraw(4, 1), draw(4)], 'Ré–Do♯–Ré : descends d’un demi-ton puis reviens à la note naturelle.'),
          tab('Bend du trou 2', [draw(2), bendDraw(2, 2), draw(2)], 'Sol–Fa–Sol : deux demi-tons, la blue note travaillée ailleurs dans l’appli.'),
          tab('Grace note du trou 3', [bendDraw(3, 1), draw(3)], 'Si♭ très bref vers Si ; la première note doit être une impulsion, pas une note égale.'),
          tab('Staccato et trille originaux', [draw(4), draw(4), draw(5), draw(4), draw(5), draw(4)], 'Détache les deux premières notes, puis alterne rapidement les trous 4 et 5 aspirés.'),
        ]
      ),
      exercise(
        'gelling-08',
        'Pentatoniques et gamme blues',
        '5',
        'Leçon 8 · exercice original',
        'Trois gammes vérifiées pour comparer les degrés majeurs, mineurs et la quinte baissée du blues.',
        [
          'Joue chaque gamme lentement en nommant les degrés plutôt qu’en mémorisant seulement les trous.',
          'Compare la pentatonique majeure et mineure, puis repère le Ré♭ ajouté dans la gamme de Sol blues.',
          'Crée un lick de trois notes dans chaque gamme et garde le même rythme pour entendre la différence.'
        ],
        BLUES_SCALES.filter(scale => scale.position.startsWith('2e')).map(scale => scale.tab)
      ),
      exercise(
        'gelling-09',
        '3e position et gamme de Ré blues',
        '3',
        'Leçon 9 · exercice original',
        'Un exercice original en Ré mineur pour relier les notes maison, l’accord mineur et la quinte baissée.',
        [
          'Retrouve les Ré des trous 1, 4 et 8 aspirés ; le trou 5 aspiré donne Fa, pas Ré.',
          'Joue l’accord de Ré mineur puis la gamme en nommant la quinte baissée La♭.',
          'Improvise avec Ré, Fa et La avant d’ajouter La♭ comme note de passage.',
          'Termine par un train de doubles croches en comptant « 1 et 2 et » sans accélérer.'
        ],
        [
          scaleTab('d-blues'),
          tab('Accord de Ré mineur', [draw([4, 5, 6], 4), bar(), draw(4), draw(5), draw(6), draw(4, 2)], 'Ré–Fa–La sur les trous 4 à 6 aspirés, puis retour à la note maison.'),
          tab('Train original en doubles croches', [...repeated(draw(4), 4), bar(), ...repeated(draw(4), 4)], 'Deux groupes de quatre doubles croches ; garde chaque attaque égale et détendue.'),
        ]
      ),
      exercise(
        'gelling-10',
        '6/8, 12/8 et turnaround',
        '6',
        'Leçon 10 · exercice original',
        'Des repères originaux pour compter les subdivisions, régler l’outil Rythme et construire une fin de grille.',
        [
          'Dans Outils → Rythme, choisis 6 temps pour le 6/8 ou 12 temps pour le 12/8 ; le BPM correspond à chaque clic.',
          'Compte le 6/8 en six subdivisions et le 12/8 en quatre groupes de trois, puis joue les accents sans précipiter.',
          'Ouvre House of the Rising Sun : cette adaptation de l’appli est en 1re position et 6/8, tandis que le PDF propose un arrangement en 3e position.',
          'Termine par ton propre turnaround I–V avant de rejouer la grille depuis le début.'
        ],
        [
          tab('6/8 — deux groupes de trois', [draw(4), draw(5), blow(6), draw(6), blow(7), draw(8), bar()], 'Compte 1–2–3–4–5–6 avec deux appuis principaux sur 1 et 4.'),
          tab('12/8 — quatre groupes de trois', [...repeated(draw(2), 3), ...repeated(draw(3), 3), ...repeated(blow(4), 3), ...repeated(draw(4), 3), bar()], 'Compte quatre temps principaux, chacun divisé en trois ; ne joue pas nécessairement toutes les positions.'),
          tab('Turnaround original I–V', [draw(3), draw(2), bar(), draw(5), draw(4)], 'Si–Sol sur le I puis Fa–Ré vers le V ; cette conclusion est créée pour l’appli.')
        ]
      )
    ]
  }
]

export const METHOD_EXERCISES = METHOD_PHASES.flatMap(phase => phase.exercises)

const twinkleTabs = [
  tab('1 — Thème A', [blow(4), blow(4), blow(6), blow(6), draw(6), draw(6), blow(6, 2), bar(), draw(5), draw(5), blow(5), blow(5), draw(4), draw(4), blow(4, 2)], 'Adaptation simplifiée en Do, sans paroles.'),
  tab('2 — Thème B', [blow(6), blow(6), draw(5), draw(5), blow(5), blow(5), draw(4, 2), bar(), blow(6), blow(6), draw(5), draw(5), blow(5), blow(5), draw(4, 2)], 'Contraste avant de revenir au thème A. Enchaîne les phrases 1–2–1.')
]

export const METHOD_SONGS: Song[] = [
  {
    id: 's16',
    title: 'Good Night, Ladies',
    artist: 'Traditionnel',
    icon: '🌙',
    style: 'Mélodie traditionnelle',
    niveau: 'Débutant',
    position: '1re',
    suggestedBpm: 92,
    meter: '3/4',
    timeSignature: 3,
    desc: 'Mélodie traditionnelle citée dans Harmonica For Dummies, chapitre 5. Arrangement simplifié créé pour l’appli, sans paroles et sans reproduction de la tablature du livre.',
    tips: 'Travaille d’abord les glissements sur un même souffle, puis les changements de direction entre les phrases.',
    yt: 'Good Night Ladies harmonica tutorial',
    tabs: [
      tab('Phrase 1 — adaptation simplifiée', [blow(5), blow(4), blow(3), blow(4), bar(), blow(5), blow(4), draw(4), draw(4)], 'Mi–Do–Sol–Do puis Mi–Do–Ré–Ré.'),
      tab('Phrase 2 — adaptation simplifiée', [blow(5), blow(4), draw(5), draw(5), draw(5), blow(5), blow(5), draw(4), draw(4), blow(4, 2)], 'Termine sur un Do tenu deux temps.')
    ]
  },
  {
    id: 's17',
    title: 'Michael, Row the Boat Ashore',
    artist: 'Traditionnel',
    icon: '⛵',
    style: 'Spirituel traditionnel',
    niveau: 'Débutant',
    position: '1re',
    suggestedBpm: 84,
    meter: '4/4',
    timeSignature: 4,
    desc: 'Spirituel traditionnel cité dans Harmonica For Dummies, chapitre 5. Adaptation mélodique simplifiée et originale pour travailler les trous 4 à 6.',
    tips: 'Joue les notes du médium sans couper le souffle, puis ajoute les descentes en notes voisines.',
    yt: 'Michael Row the Boat Ashore harmonica tutorial',
    tabs: [
      tab('Phrase 1 — adaptation simplifiée', [blow(4), blow(5), blow(6), blow(5), blow(6), draw(6), blow(6), bar(), blow(5), blow(6), draw(6), blow(6)], 'Appuie sur les changements entre les trous 4, 5 et 6 sans précipiter le tempo.'),
      tab('Phrase 2 — adaptation simplifiée', [blow(6), blow(5), draw(5), draw(5), draw(5), draw(4), draw(4), draw(4), draw(5), draw(4), blow(4, 2)], 'Descente en notes voisines puis Do final tenu deux temps.')
    ]
  },
  {
    id: 's18',
    title: 'Twinkle, Twinkle, Little Star',
    artist: 'Traditionnel',
    icon: '⭐',
    style: 'Comptine traditionnelle',
    niveau: 'Débutant',
    position: '1re',
    suggestedBpm: 88,
    meter: '4/4',
    timeSignature: 4,
    desc: 'Comptine traditionnelle citée dans Harmonica For Dummies, chapitre 5. Arrangement original simplifié pour travailler le saut entre les trous 4 et 6.',
    tips: 'Enchaîne les phrases 1–2–1. Isole le saut Do–Sol avant de jouer le morceau entier.',
    yt: 'Twinkle Twinkle Little Star harmonica tutorial',
    tabs: twinkleTabs
  }
]
