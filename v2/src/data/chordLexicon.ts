import type { LexiconCategory, LexiconTerm } from '../types'

function major(root: string, spelling: string, use: string): LexiconTerm {
  return { word: `${root} majeur`, def: `Accord majeur composé de ${spelling}. ${use}` }
}

function minor(root: string, spelling: string, use: string): LexiconTerm {
  return { word: `${root} mineur`, def: `Accord mineur composé de ${spelling}. ${use}` }
}

export const CHORD_LEXICON: LexiconCategory = {
  cat: 'Accords & tonalités',
  color: '#8a4a98',
  terms: [
    { word: 'Majeur', def: 'Qualité d’un accord ou d’une gamme avec une tierce majeure, soit quatre demi-tons au-dessus de la fondamentale. Un accord majeur associe fondamentale, tierce majeure et quinte juste, comme Do–Mi–Sol.', aliases: ['Majeure', 'Major'] },
    { word: 'Mineur', def: 'Qualité d’un accord ou d’une gamme avec une tierce mineure, soit trois demi-tons au-dessus de la fondamentale. Un accord mineur associe fondamentale, tierce mineure et quinte juste, comme Ré–Fa–La.', aliases: ['Mineure', 'Minor'] },
    major('Do', 'Do–Mi–Sol', 'C’est l’accord I en Do et le IV en blues de Sol. Sur harmonica en Do, les trous 1 à 4 soufflés donnent Do–Mi–Sol–Do.'),
    major('Ré', 'Ré–Fa♯–La', 'C’est l’accord V en blues de Sol. Le Fa♯ n’est pas naturel sur un harmonica en Do : ne le confonds pas avec le Ré mineur naturel des trous 4 à 6 aspirés.'),
    major('Mi♭', 'Mi♭–Sol–Si♭', 'C’est l’accord I en blues de Mi♭ sur un harmonica en Mi♭.'),
    major('Mi', 'Mi–Sol♯–Si', 'C’est l’accord I en blues de Mi sur un harmonica en Mi ; il contient un Sol♯.'),
    major('Fa', 'Fa–La–Do', 'C’est l’accord I en Fa et le IV en Do.'),
    major('Fa♯', 'Fa♯–La♯–Do♯', 'C’est l’accord V en blues de Si sur un harmonica en Mi ; ses altérations demandent des techniques avancées.'),
    major('Sol', 'Sol–Si–Ré', 'C’est l’accord I en blues de Sol sur un harmonica en Do. Les trous 1 à 3 aspirés donnent ses trois notes.'),
    major('La', 'La–Do♯–Mi', 'C’est l’accord I en blues de La sur un harmonica en La ; il contient un Do♯.'),
    major('Si♭', 'Si♭–Ré–Fa', 'C’est l’accord I en blues de Si♭ sur un harmonica en Si♭.'),
    major('Si', 'Si–Ré♯–Fa♯', 'C’est l’accord I en blues de Si et le V en blues de Mi.'),
    minor('Ré', 'Ré–Fa–La', 'Sur harmonica en Do, les trous 4 à 6 aspirés donnent ces notes. C’est un repère de 3e position en Ré mineur.'),
    minor('La', 'La–Do–Mi', 'C’est le centre de 3e position sur un harmonica en Sol.'),
    minor('Mi', 'Mi–Sol–Si', 'C’est le centre de 3e position sur un harmonica en Ré.'),
    minor('Si', 'Si–Ré–Fa♯', 'C’est le centre de 3e position sur un harmonica en La.'),
    minor('Fa♯', 'Fa♯–La–Do♯', 'C’est le centre de 3e position sur un harmonica en Mi.'),
    minor('Sol', 'Sol–Si♭–Ré', 'C’est le centre de 3e position sur un harmonica en Fa.'),
    minor('Do', 'Do–Mi♭–Sol', 'C’est le centre de 3e position sur un harmonica en Si♭.'),
    minor('Fa', 'Fa–La♭–Do', 'C’est le centre de 3e position sur un harmonica en Mi♭.')
  ]
}
