import type { Direction, Phase, Song, Tab, TabNote } from '../types'

export const BOOK_REFERENCES = {
  archiveUrl: 'https://archive.org/details/bluesharmonicafo0000yerx/bluesharmonicafo0000yerx',
  contentsUrl: 'https://www.prestomusic.com/books/products/8716145--blues-harmonica-for-dummies',
  audioUrl: 'https://www.dummies.com/book-companion/blues-harmonica-for-dummies-resource-center-267793/'
}

function note(h: number | number[], d: Direction, beats?: number): TabNote {
  return { h, d, ...(beats ? { beats } : {}) }
}

const blow = (h: number | number[], beats?: number) => note(h, 'b', beats)
const draw = (h: number | number[], beats?: number) => note(h, 'd', beats)
const bar = (): TabNote => ({ sep: true })

function tab(label: string, notes: TabNote[], hint?: string): Tab {
  return { label, notes, ...(hint ? { hint } : {}) }
}

export const BOOK_PHASES: Phase[] = [
  {
    id: 'book-basics',
    num: '+',
    title: 'Lire, compter et créer',
    subtitle: 'Compléments · chapitres 3 et 6',
    niveau: 'Débutant',
    color: '#2a7a52',
    bg: '#e8f5ee',
    badge: 'Contenu original',
    exercises: [
      {
        id: 'book-tabs',
        title: 'Lire une tablature et compter les mesures',
        icon: '≡',
        tag: 'Chapitres 3 et 5 · complément original',
        why: 'Un complément original pour relier les symboles, les trous et le découpage rythmique avant d’ouvrir un morceau lié.',
        steps: [
          'Repère la flèche avant chaque numéro : ↑ signifie souffler et ↓ aspirer.',
          'Joue chaque note lentement, puis compte quatre temps par groupe séparé par une barre verticale.',
          'Ouvre la tablature de Frère Jacques liée à cet exercice et retrouve les mêmes symboles dans le morceau.'
        ],
        tabs: [
          tab('Souffles, aspirations et barre de mesure', [blow(4), draw(4), blow(5), draw(5), bar(), blow(4), draw(4)], '↑4 = Do soufflé ; ↓4 = Ré aspiré. La barre verticale marque la fin du groupe.'),
          tab('Deux groupes de quatre temps', [blow(4), draw(4), blow(5), draw(5), bar(), blow(5), draw(5), blow(4), draw(4), bar()], 'Compte « 1, 2, 3, 4 » dans chaque groupe sans accélérer.')
        ]
      },
      {
        id: 'book-lick',
        title: 'Construire un lick de trois notes',
        icon: '✦',
        tag: 'Chapitre 6 · complément original',
        why: 'Une courte idée originale pour comprendre comment un lick naît d’un accord puis se transforme par le rythme.',
        steps: [
          'Joue les trois notes de l’accord de Sol en 2e position, sans chercher la vitesse.',
          'Répète l’idée deux fois à l’identique, puis change uniquement sa dernière durée.',
          'Compare avec le riff lié et note une différence de rythme ou de direction.'
        ],
        tabs: [
          tab('Idée de départ : Sol–Si–Ré', [draw(2), draw(3), draw(1)], 'Trois notes de l’accord de Sol en 2e position sur harmonica en Do.'),
          tab('Variante rythmique originale', [draw(2), draw(2), draw(3), draw(1), bar(), draw(2), draw(3), draw(1), draw(1, 2)], 'Change seulement les durées et écoute l’effet sur la fin de phrase.')
        ]
      }
    ]
  },
  {
    id: 'book-registers',
    num: '+',
    title: 'Registres grave et aigu',
    subtitle: 'Complément · chapitre 8',
    niveau: 'Intermédiaire',
    color: '#c85a20',
    bg: '#fdf0e8',
    badge: 'Contenu original',
    exercises: [
      {
        id: 'book-low',
        title: 'Faire sonner le registre grave',
        icon: '●',
        tag: 'Chapitre 8 · complément original',
        why: 'Un exercice original de sons longs pour stabiliser les trous 1 à 3 sans forcer le volume.',
        steps: [
          'Joue chaque note deux temps avec un volume régulier et une attaque douce.',
          'Écoute la différence de timbre entre aspiration et expiration sur le même trou.',
          'Ouvre le morceau lié et repère les passages qui utilisent ce registre.'
        ],
        tabs: [
          tab('Sons longs dans les trous 1 à 3', [draw(1, 2), blow(1, 2), draw(2, 2), blow(2, 2), bar(), draw(3, 2), blow(3, 2)], 'Garde la gorge ouverte et évite de compenser par une pression excessive.')
        ]
      },
      {
        id: 'book-high',
        title: 'Aborder le registre aigu',
        icon: '◐',
        tag: 'Chapitre 8 · complément original',
        why: 'Une progression originale vers les trous 7 à 10 pour travailler la précision sans crisper la bouche.',
        steps: [
          'Commence sur le trou 7 et avance seulement lorsque chaque note est claire.',
          'Garde les lèvres détendues sans pincer et réduis le volume si le son devient dur.',
          'Ouvre le morceau lié pour comparer ces repères avec une mélodie qui monte dans l’aigu.'
        ],
        tabs: [
          tab('Repères dans les trous 7 à 10', [blow(7), draw(8), blow(8), draw(9), blow(9), draw(10), blow(10)], 'Do–Ré–Mi–Fa–Sol–La–Do sur harmonica en Do, sans bend.')
        ]
      }
    ]
  },
  {
    id: 'book-positions',
    num: '+',
    title: '1re, 3e position et blues mineur',
    subtitle: 'Compléments · chapitres 12 à 16',
    niveau: 'Intermédiaire',
    color: '#8a4a98',
    bg: '#f8eef8',
    badge: 'Contenu original',
    exercises: [
      {
        id: 'book-first',
        title: 'Trouver la 1re position',
        icon: '1',
        tag: 'Chapitres 12 et 13 · complément original',
        why: 'Un repère original en Do majeur pour comprendre le centre tonal de la 1re position avant de jouer les morceaux liés.',
        steps: [
          'Joue l’arpège de Do puis reviens plusieurs fois sur le trou 4 soufflé.',
          'Fais sonner l’accord de Do sans chercher à ajouter un bend.',
          'Ouvre Ode à la joie ou Amazing Grace et retrouve cette sensation de repos sur les notes principales.'
        ],
        tabs: [
          tab('Arpège de Do en 1re position', [blow(4), blow(5), blow(6), blow(7)], 'Do–Mi–Sol–Do sur harmonica en Do.'),
          tab('Accord de Do', [blow([1, 2, 3, 4], 4)], 'Les trous 1 à 4 soufflés donnent Do–Mi–Sol–Do.')
        ]
      },
      {
        id: 'book-third',
        title: 'Trouver la 3e position en Ré dorien',
        icon: '3',
        tag: 'Chapitres 12 et 14 · complément original',
        why: 'Une gamme originale en Ré dorien pour entendre le centre mineur de la 3e position sur un harmonica en Do.',
        steps: [
          'Joue la gamme lentement en partant du Ré du trou 4 aspiré.',
          'Reviens sur le Ré du trou 4 aspiré, puis sur celui du trou 8 aspiré pour sentir le centre tonal.',
          'Improvise ensuite avec seulement Ré, Fa et La pendant une grille en Ré dorien.'
        ],
        tabs: [
          tab('Gamme de Ré dorien', [draw(4), blow(5), draw(5), blow(6), draw(6), draw(7), blow(7), draw(8)], 'Ré–Mi–Fa–Sol–La–Si–Do–Ré, sans bend sur harmonica en Do.')
        ]
      },
      {
        id: 'book-minor',
        title: 'Jouer un accord de Ré mineur',
        icon: '−',
        tag: 'Chapitre 16 · complément original',
        why: 'Un voicing original pour vérifier à l’oreille les trois notes de Ré mineur avant de les utiliser dans un blues mineur.',
        steps: [
          'Aspirer les trous 4, 5 et 6 ensemble et écoute les notes Ré–Fa–La.',
          'Joue ensuite les notes séparément, puis à nouveau ensemble.',
          'Termine sur le trou 4 aspiré pour entendre la note maison en 3e position.'
        ],
        tabs: [
          tab('Ré mineur en accord et en arpège', [draw([4, 5, 6], 4), bar(), draw(4), draw(5), draw(6), draw(4, 2)], 'Les trous 4 à 6 aspirés donnent Ré–Fa–La : un accord de Ré mineur.')
        ]
      }
    ]
  },
  {
    id: 'book-forms',
    num: '+',
    title: 'Formes blues alternatives',
    subtitle: 'Complément · chapitre 17',
    niveau: 'Intermédiaire',
    color: '#4a5fa0',
    bg: '#eeeef8',
    badge: 'Contenu original',
    exercises: [
      {
        id: 'book-eight',
        title: 'Compter la forme de base en 8 mesures',
        icon: '8',
        tag: 'Chapitre 17 · complément original corrigé',
        why: 'Une grille de travail originale corrigée à partir du schéma 17-1 du document fourni : quatre phrases de deux mesures et des changements à mi-mesure dans le turnaround.',
        steps: [
          'Compte quatre phrases de deux mesures : I–I7, IV–IV7, I–V, puis I→IV–I→V.',
          'Joue seulement la note racine indiquée. Dans les mesures 7 et 8, change d’accord à mi-mesure : I puis IV, puis I puis V.',
          'En variante, remplace le I7 de la mesure 2 par V. Compare avec la grille de 12 mesures dans Outils : ici, IV ne suit pas immédiatement V.'
        ],
        tabs: [
          tab('Forme de base en 8 mesures · racines originales', [draw(2), bar(), draw(2), bar(), blow(4), bar(), blow(4), bar(), draw(2), bar(), draw(4), bar(), draw(2), blow(4), bar(), draw(2), draw(4), bar()], 'Accords : I | I7 | IV | IV7 | I | V | I→IV | I→V. Variante : V en mesure 2. Les flèches indiquent un changement à mi-mesure. Création originale d’après le schéma 17-1, pas une transcription.')
        ]
      },
      {
        id: 'book-saints',
        title: 'Analyser la forme de When the Saints',
        icon: '♪',
        tag: 'Chapitre 17 · morceau lié',
        why: 'Un exercice d’écoute et de découpage qui utilise la tablature déjà présente dans l’appli, sans ajouter de transcription du livre.',
        steps: [
          'Ouvre la tablature du morceau lié et compte les phrases sans jouer.',
          'Repère les phrases qui se répètent et celles qui changent de direction mélodique.',
          'Joue une phrase à la fois, puis replace-la dans la forme complète en gardant le tempo.'
        ]
      }
    ]
  },
  {
    id: 'book-chromatic',
    num: '+',
    title: 'Premiers repères sur harmonica chromatique',
    subtitle: 'Complément · chapitre 15',
    niveau: 'Avancé',
    color: '#c8960a',
    bg: '#fdf8e8',
    badge: 'Contenu original',
    exercises: [
      {
        id: 'book-chromatic',
        title: 'Comprendre le coulissant et les altérations',
        icon: '↔',
        tag: 'Chapitre 15 · complément original',
        why: 'Une introduction originale au fonctionnement du chromatique, distincte des tablatures diatoniques utilisées ailleurs dans l’appli.',
        steps: [
          'Observe le bouton coulissant sans jouer, puis actionne-le doucement pour comprendre qu’il change le circuit d’air.',
          'Sur un même trou, compare le son bouton sorti et bouton enfoncé en soufflant, puis en aspirant.',
          'Note les hauteurs obtenues et vérifie-les avec un accordeur ; ne force jamais le coulissant.',
          'Ces repères ne sont pas compatibles avec le format de tablature diatonique de l’appli : conserve tes relevés dans ta note personnelle.'
        ]
      }
    ]
  }
]

export const BOOK_EXERCISES = BOOK_PHASES.flatMap(phase => phase.exercises)

function tabsFromExercise(phases: Phase[], exerciseId: string): Tab[] {
  const tabs = phases.flatMap(phase => phase.exercises).find(exercise => exercise.id === exerciseId)?.tabs
  if (!tabs) throw new Error(`Tablatures sources introuvables pour ${exerciseId}`)
  return tabs.map(tab => ({ ...tab, notes: tab.notes.map(note => ({ ...note })) }))
}

export function createBookSongs(phases: Phase[]): Song[] {
  const brotherTabs = tabsFromExercise(phases, 'p3e2')
  const marySource = tabsFromExercise(phases, 'p7e2')
  const maryTabs = [
    {
      ...marySource[0],
      label: 'Mary Had a Little Lamb — première partie',
      hint: 'Mélodie seule. Dans l’exercice de tongue block, lève la langue sur les temps 2 et 4 pour ajouter l’accord.'
    },
    tab('Mary Had a Little Lamb — seconde partie', [
      blow(5), draw(4), blow(4), draw(4), bar(),
      blow(5), blow(5), blow(5), blow(5), bar(),
      draw(4), draw(4), blow(5), draw(4), bar(),
      blow(4, 4)
    ], 'Termine sur un Do tenu quatre temps. Cette seconde partie complète la mélodie traditionnelle.')
  ]

  return [
    {
      id: 's14',
      title: 'Frère Jacques',
      artist: 'Traditionnel',
      icon: '🎵',
      style: 'Comptine',
      niveau: 'Débutant',
      position: '1re',
      suggestedBpm: 80,
      desc: 'Comptine traditionnelle déjà travaillée dans l’exercice p3e2. Cette fiche permet d’ouvrir sa tablature depuis les exercices liés.',
      tips: 'Travaille une phrase à la fois et garde le même tempo dans les répétitions.',
      yt: 'Frère Jacques harmonica tutorial',
      tabs: brotherTabs
    },
    {
      id: 's15',
      title: 'Mary Had a Little Lamb',
      artist: 'Traditionnel',
      icon: '🐑',
      style: 'Comptine & tongue block',
      niveau: 'Débutant',
      position: '1re',
      suggestedBpm: 84,
      desc: 'Mélodie traditionnelle commencée dans l’exercice p7e2 et complétée ici par sa seconde partie. Les deux fiches restent liées.',
      tips: 'Apprends d’abord la mélodie seule, puis ajoute les accords en tongue block sur les temps 2 et 4.',
      yt: 'Mary Had a Little Lamb harmonica tutorial',
      tabs: maryTabs
    }
  ]
}
