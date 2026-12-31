import type { LexiconCategory } from '../types'

export const TECHNIQUE_LEXICON: LexiconCategory = {
  cat: 'Ornements, textures & répertoire',
  color: '#4a5fa0',
  terms: [
    { word: 'Diatonique', def: 'Qualifie un harmonica dont les notes naturelles appartiennent à une tonalité principale. Un modèle Richter en Do fournit surtout les notes de Do majeur, avec quelques bends et overbends pour aller plus loin.', aliases: ['Diatoniques'] },
    { word: 'Chromatique', def: 'Qualifie un instrument ou un jeu permettant de produire les douze hauteurs de la gamme chromatique. Sur harmonica chromatique, un coulissant dirige l’air vers des anches différentes pour obtenir les altérations.', aliases: ['Chromatiques'] },
    { word: 'Ornement', def: 'Décoration brève ajoutée à une mélodie, comme un trille, un glissé ou une grace note, sans changer sa structure principale.', aliases: ['Ornements'] },
    { word: 'Trille / Shake', def: 'Alternance rapide entre deux notes voisines. Au shake harmonica, le poignet fait généralement pivoter l’instrument d’un trou à l’autre.' },
    { word: 'Rip', def: 'Glissé rapide depuis plusieurs trous vers une note cible, utilisé comme approche expressive avant d’atterrir sur la note principale.', aliases: ['Rips'] },
    { word: 'Boing', def: 'Ornement qui quitte la note principale vers le haut avant de s’effacer, comme un petit rebond en fin de phrase.', aliases: ['Boings'] },
    { word: 'Fall-off', def: 'Chute expressive qui quitte la note principale vers le bas avant de disparaître, souvent en fin de phrase.', aliases: ['Fall-offs'] },
    { word: 'Grace note', def: 'Note très brève jouée juste avant la note principale pour la préparer ou lui donner une attaque particulière.', aliases: ['Grace notes', 'Note d’appui', 'Notes d’appui'] },
    { word: 'Rake', def: 'Balayage rythmique obtenu en tongue block en déplaçant la langue pour faire successivement sonner différentes parties de l’accord.', aliases: ['Rakes'] },
    { word: 'Shimmer', def: 'Alternance très rapide entre deux notes distantes en tongue block, produisant un trémolo brillant.', aliases: ['Shimmers'] },
    { word: 'Corner switching', def: 'Technique de tongue block qui passe d’un coin de la bouche à l’autre pour sauter entre deux notes sans faire sonner les trous intermédiaires.' },
    { word: 'Locked split', def: 'Split dont l’écart entre les deux notes reste fixe pendant un déplacement. Un split des trous 1 et 4 soufflés produit ainsi deux Do à l’octave.', aliases: ['Locked splits'] },
    { word: 'Double tonguing', def: 'Articulation rapide alternant deux positions de langue, souvent avec les syllabes « ta-ka » ou « da-ga », pour détacher les notes sans interrompre le flux d’air.', aliases: ['Double tongues'] },
    { word: 'Release', def: 'Retour progressif d’une note bendée vers sa hauteur naturelle en relâchant la position de la langue.', aliases: ['Releases', 'Relâchement'] },
    { word: 'Overbend', def: 'Terme général pour un overblow ou un overdraw : une note obtenue au-dessus de la note naturelle par une position particulière de la cavité buccale et un réglage adapté de l’instrument.', aliases: ['Overbends'] },
    { word: 'Draw chord', def: 'Accord obtenu en aspirant plusieurs trous. Sur un harmonica en Do, les trous 1 à 4 aspirés donnent les notes de Sol majeur, accord maison en 2e position.', aliases: ['Draw chords', 'Accord aspiré', 'Accords aspirés'] },
    { word: 'Turnaround', def: 'Passage de fin de grille qui crée une tension et ramène vers le début. Dans un blues de 12 mesures, il occupe souvent la dernière mesure.', aliases: ['Turnarounds'] },
    { word: 'Groove', def: 'Sensation de pulsation et de mouvement produite par le placement rythmique des notes, des accents et des silences.', aliases: ['Grooves'] },
    { word: 'Riff', def: 'Motif court et reconnaissable répété pendant un morceau, souvent pour porter son rythme ou son identité. Il se distingue du lick, plus libre et réutilisable dans une improvisation.', aliases: ['Riffs'] },
    { word: 'Pentatonique', def: 'Gamme de cinq notes. La pentatonique majeure utilise les degrés 1, 2, 3, 5 et 6 ; la mineure utilise 1, ♭3, 4, 5 et ♭7.', aliases: ['Pentatoniques', 'Pentatonic'] },
    { word: 'Gamme blues', def: 'Gamme de six notes formée par les degrés 1, ♭3, 4, ♭5, 5 et ♭7. La quinte baissée (♭5) s’ajoute à la pentatonique mineure pour créer la tension blues.', aliases: ['Gammes blues', 'Blues scale'] },
    { word: 'Quick IV', def: 'Variante d’un blues de 12 mesures où la mesure 2 passe rapidement à l’accord IV avant de revenir au I en mesure 3.', aliases: ['Quick 4'] },
    { word: 'Call and response', def: 'Dialogue musical entre une phrase et sa réponse, souvent entre chanteur et instrument ou entre deux musiciens. Les silences laissés à l’autre font partie de l’exercice.', aliases: ['Call & response', 'Appel et réponse'] },
    { word: 'Swing', def: 'Placement rythmique qui allonge la première subdivision et raccourcit la suivante, souvent en jouant les positions 1 et 3 d’un triolet.', aliases: ['Swingué', 'Swinguée'] },
    { word: 'Shuffle', def: 'Rythme continu fondé sur des croches swinguées, avec une sensation long-court régulière qui porte le blues et le rock.', aliases: ['Shuffles'] }
  ]
}
