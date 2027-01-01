import type { LexiconCategory } from '../types'

export const CHORD_LEXICON: LexiconCategory = {
  cat: 'Accords',
  color: '#8a4a98',
  terms: [
    { word: 'Majeur', def: 'Type d’accord à la sonorité souvent claire et stable. La fondamentale est la note de départ qui donne son nom à l’accord. La note du milieu se place 4 demi-tons au-dessus d’elle et la note du haut 7 demi-tons au-dessus. Exemple : en Do majeur, la fondamentale est Do et l’accord est Do–Mi–Sol.', aliases: ['Majeure', 'Major'] },
    { word: 'Mineur', def: 'Type d’accord à la sonorité souvent plus douce ou plus sombre. La fondamentale est la note de départ qui donne son nom à l’accord. La note du haut reste à 7 demi-tons, mais la note du milieu n’est qu’à 3 demi-tons au lieu de 4. Exemple : Do mineur = Do–Mi♭–Sol ; seul le Mi de Do majeur descend d’un demi-ton.', aliases: ['Mineure', 'Minor'] }
  ]
}
