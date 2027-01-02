import type { Exercise, Phase, Song, Tab } from '../types'
import { BLOWIN_SONG_CORRECTION } from './blowinContent'

const PHASE_CORRECTIONS: Record<string, Partial<Phase>> = {
  p_flair: { title: 'Ornements — flair et vélocité', subtitle: 'Ornements et vitesse' },
  p12: { subtitle: 'Technique avancée' }
}

const EXERCISE_CORRECTIONS: Record<string, Partial<Exercise>> = {
  p1e7: {
    why: 'Au début, presque tout le monde sonne haché : chaque note est séparée par un petit arrêt. En gardant le souffle continu quand tu changes de trou, tu sonnes déjà mieux que 90 % des débutants. C’est la différence entre legato (connecté) et staccato (haché).',
    steps: [
      'Garde la bouche sur l’harmonica en permanence — ne jamais la retirer entre les notes.',
      'Au lieu de souffler trou 5, t’arrêter, retirer la bouche, te repositionner sur trou 6 puis souffler, fais plutôt : souffler trou 5, glisser la bouche vers trou 6 sans arrêter le souffle.',
      'Le souffle doit être un courant continu pendant tout le glissement, comme une seule respiration qui traverse plusieurs notes.',
      'Exerce-toi sur l’arpège de Do (trous 4-5-6-7 soufflés) en gardant l’air qui coule sans interruption du début à la fin.'
    ]
  },
  p5e4: {
    steps: [
      'Sans harmonica : « Aaaa-Taaa-Taaa-Taaa » sur un souffle continu.',
      'Avec harmonica trou 4 aspiré : joue une note longue et l’interrompre avec des T réguliers.',
      'Double tonguing rapide : alterne « ta-ka » (ou « da-ga ») en gardant le flux d’air régulier.'
    ]
  },
  p6e1: {
    steps: [
      'Chuchoter « Ah-Ah-Ah-Ah » : pulsations séparées à la glotte.',
      'Connecter ces pulsations : flux continu avec pulsations douces, sans jamais couper l’air.',
      'Avec harmonica trou 4 aspiré : maintenir et appliquer les pulsations de gorge.',
      '⚠ L’abdomen ne doit PAS bouger — tout se passe à la glotte.'
    ]
  },
  p8e4: {
    why: 'Bender n’est que la moitié du travail. Tenir la position du bend puis reprendre le souffle depuis cette position permet de jouer les blue notes comme des notes normales.',
    steps: [
      'Étape 2 : Draw 4 → bend → stoppe le souffle sans relâcher la langue. Pendant le silence, conserve la position qui produit la note baissée.',
      'Étape 3 : reprends le souffle sans bouger la langue → la note repart déjà baissée.',
      'Pense « Eee-Ooh! … Ooh-Eee ». Ne rien bouger quand tu stoppe.'
    ]
  },
  p9e1: {
    steps: [
      'Yellow Bird lick sur Draw 2. Écoute lequel arrive en premier : superficiel (1 demi-ton) ou profond (2 demi-tons).',
      'Travaille le premier obtenu avant de chercher l’autre.',
      'Bend profond : K-spot plus reculé, mâchoire légèrement baissée. Pense « eee-YOO ».'
    ]
  },
  p10e4: {
    steps: [
      'Ouvre sur les trous 1 à 4, bloque les trous 2 et 3 avec la langue et laisse les trous 1 et 4 libres aux deux coins.',
      'Glisse l’harmonica en conservant cet écart fixe.',
      'Souffler sur les trous 1 et 4 donne deux Do séparés par une octave. Déplace ce voicing sans changer l’écart.'
    ]
  },
  p11e1: {
    steps: [
      'Aspirer les trous 1-4 ensemble. C’est le « home » en 2e position (accord de Sol).',
      'Joue une phrase et reviens terminer sur ce draw chord.',
      'Sur un harmonica en Do en 2e position, le 2 aspiré donne Sol ; en le bendant de deux demi-tons vers Fa, tu obtiens la blue note décrite dans le lexique.'
    ]
  },
  pflair1: {
    why: 'Le shake est l’ornement blues le plus utilisé. Il transforme une note ordinaire en texture vivante et expressive. On l’entend dans presque tous les solos de blues et de rock.',
    steps: [
      'Choisis deux trous adjacents (ex. trous 4 et 5). Les deux doivent être dans la même direction (tous les deux aspirés ou tous les deux soufflés).',
      'Tiens l’harmonica et fais pivoter rapidement le poignet droit d’un trou à l’autre. C’est l’harmonica qui bouge, pas la tête.',
      'Commence lentement (2 allers-retours par seconde), puis accélère progressivement.',
      'Le trou de gauche est la note principale, le trou de droite est la note ajoutée. Reviens toujours sur la gauche.'
    ]
  },
  pflair2: {
    why: 'Le rip crée une approche dramatique vers une note cible. Au lieu d’arriver directement sur la note, on glisse depuis plusieurs trous à gauche. Son caractéristique du jazz et du blues expressif.',
    steps: [
      'Choisis une note cible (ex. Blow 6).',
      'Pars de 3 ou 4 trous à gauche de la cible (ex. Blow 3).',
      'Glisse l’harmonica rapidement vers la droite tout en soufflant (ou en aspirant). Les notes intermédiaires s’entendent brièvement.',
      'Atterris sur la note cible et tiens-la. Le rip ne dure qu’une fraction de seconde.'
    ]
  },
  pflair3: {
    why: 'Le boing quitte une note vers la droite (montant). Il donne une impression de rebond ou de question sans réponse. Utilisé en jazz et parfois en blues pour des fins de phrase insolites.',
    steps: [
      'Joue une note cible (ex. Draw 4).',
      'Quitte vers la droite (trous 5-6-7) en maintenant l’aspiration. Le son monte et s’efface.',
      'Le mouvement est bref et fluide. La note cible est la note principale, le boing est la queue.',
      'Expérimente : la vitesse du boing change complètement l’effet.'
    ]
  },
  pflair4: {
    why: 'Le fall-off quitte une note vers la gauche (descendant). Le son tombe et disparaît. Très utilisé en blues et en jazz pour finir des phrases avec une couleur mélancolique ou décontractée.',
    steps: [
      'Joue une note cible (ex. Blow 6).',
      'Quitte vers la gauche (trous 5-4-3) en maintenant le souffle. Le son descend et s’efface.',
      'Garde le même type de souffle (blow ou draw). Le mouvement est fluide, pas haché.',
      'La chute peut être lente (dramatique) ou rapide (décontractée).'
    ]
  },
  pflair5: {
    why: 'La grace note est une note très brève jouée juste avant la note principale. Elle lui donne un accent percussif et du caractère. C’est l’équivalent d’une consonne avant une voyelle en chant.',
    steps: [
      'Choisis la note principale (ex. Draw 4).',
      'Place sur le trou adjacent (ex. trou 3 ou 5) une fraction de seconde avant.',
      'Bouge immédiatement sur la note principale. La grace note doit être quasi inaudible — juste une impulsion.',
      'La note principale doit être clairement plus longue et plus forte que la grace note.'
    ]
  },
  pflair6: {
    tag: 'vélocité',
    why: 'La vitesse ne s’obtient pas en essayant de jouer vite. Elle vient de la précision à tempo lent, répétée jusqu’à devenir automatique. C’est comme apprendre à parler : d’abord les sons, puis les mots, puis les phrases.',
    steps: [
      'Étape 1 — Commence très lentement : joue chaque note en sachant exactement où elle est, comment elle sonne et comment y arriver. Si une note est incertaine, travaille-la isolément.',
      'Étape 2 — Apprends par petits blocs : découpe la séquence en morceaux de 2-3 notes. Maîtrise chaque bloc seul avant de les assembler.',
      'Étape 3 — Accélère progressivement : augmente le tempo de 5 BPM à la fois. Ne dépasse jamais le tempo où les gestes deviennent imprécis.',
      'Étape 4 — Pense en phrases : quand les gestes sont automatiques, ne pense plus note par note mais en groupes de notes. Comme lire des mots entiers plutôt que des lettres.'
    ]
  }
}

const TAB_CORRECTIONS: Record<string, Record<number, Partial<Tab>>> = {
  p1e7: { 0: { hint: 'Le souffle ne s’arrête jamais entre les notes. Glisse, ne saute pas.' } },
  p2e1: { 0: { hint: 'Si tu entends une seule note claire à chaque fois (pas un accord), le pucker fonctionne.' } },
  p4e2: { 0: { label: 'Wah sur accord aspiré', hint: 'Tiens l’accord 4 temps. Mains fermées au début, ouvre progressivement vers la fin (le wah).' } },
  p5e3: { 0: { hint: 'Hah-Hah-Hah-Hah avec un coup de ventre à chaque note. Même note, 4 attaques distinctes.' } },
  p7e1: { 0: { hint: 'Langue posée sur les trous 1-2-3, seul le trou 4 sonne. Note unique, pas un accord.' } },
  p8e2: { 0: { hint: 'Draw 4 normal, puis même trou avec la langue reculée doucement — la note doit descendre légèrement.' } },
  p8e4: { 0: { hint: 'Stoppe le souffle après le bend (silence) en gardant la position → reprends le Draw 4 bendé → relâche jusqu’au Draw 4 normal.' } },
  p9e2: { 0: { hint: '1 demi-ton = Si♭ ; 2 demi-tons = La ; 3 demi-tons = La♭. Commence par le niveau obtenu le plus facilement, sans forcer.' } },
  p10e1: { 0: { hint: 'Même accord 4 fois, la langue alterne sa position de gauche à droite à chaque coup.' } },
  p10e4: {
    0: {
      label: 'Split octave trous 1 et 4',
      notes: [{ h: [1, 4], d: 'b' }, { h: [1, 4], d: 'b', beats: 2 }],
      hint: 'Les trous 1 et 4 soufflés donnent deux Do séparés par une octave.'
    }
  },
  p11e2: { 0: { hint: '↓3♭♭ → ↓2 → ↑2 → ↓1 : le bend intermédiaire du trou 3 résout sur Draw 1.' } },
  pflair1: { 1: { hint: 'Même principe en soufflant. Son plus brillant.' } },
  pflair2: {
    0: { hint: 'Glisse rapidement de Blow 3 vers Blow 6. Les notes intermédiaires sont rapides, la note 6 est tenue.' },
    1: { hint: 'Glisse de Draw 1 vers Draw 4 en aspirant.' }
  },
  pflair3: { 0: { hint: 'Tiens Draw 4, puis glisse vers la droite en montant. Le son s’évanouit vers le haut.' } },
  pflair4: { 0: { hint: 'Tiens Blow 6, puis glisse vers la gauche en descendant. Le son tombe et s’évanouit.' } },
  pflair5: {
    0: { hint: 'Draw 3 brève (grace note) immédiatement suivie de Draw 4 tenue. La 3 est un clin d’œil.' },
    1: { hint: 'Blow 5 brève puis Blow 6 tenue.' }
  }
}

export function correctPhases(phases: Phase[]): Phase[] {
  return phases.map(phase => ({
    ...phase,
    ...PHASE_CORRECTIONS[phase.id],
    exercises: phase.exercises.map(exercise => {
      const tabCorrections = TAB_CORRECTIONS[exercise.id]
      const tabs = exercise.tabs?.map((tab, index) => ({ ...tab, ...tabCorrections?.[index] }))
      return {
        ...exercise,
        ...EXERCISE_CORRECTIONS[exercise.id],
        ...(tabs ? { tabs } : {})
      }
    })
  }))
}

const SONG_CORRECTIONS: Record<string, Partial<Song>> = {
  s9: BLOWIN_SONG_CORRECTION,
  s10: {
    timeSignature: 6,
    meter: '6/8',
    position: '3e',
    bends: false,
    tempoInfo: 'Mesure 6/8 : six croches par mesure, souvent ressenties en deux groupes de trois. Anacrus d’un temps ; arrangement traditionnel simplifié en 3e position.',
    desc: 'Mélodie traditionnelle en ré mineur, adaptation simplifiée et originale en 6/8 pour harmonica en Do en 3e position. L’arrangement des Animals (1964) n’est pas reproduit.',
    tips: 'Commence sur le Ré du 4 aspiré. Travaille les groupes de trois croches sans reproduire l’arpége de guitare des Animals.'
  }
}

export function correctSongs(songs: Song[]): Song[] {
  return songs.map(song => ({ ...song, ...SONG_CORRECTIONS[song.id] }))
}
