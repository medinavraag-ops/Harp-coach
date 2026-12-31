export interface PositionKey {
  harmonica: string
  first: string
  second: string
  third: string
}

export const POSITION_KEYS: PositionKey[] = [
  { harmonica: 'Do', first: 'Do', second: 'Sol', third: 'Ré mineur' },
  { harmonica: 'Sol', first: 'Sol', second: 'Ré', third: 'La mineur' },
  { harmonica: 'Ré', first: 'Ré', second: 'La', third: 'Mi mineur' },
  { harmonica: 'La', first: 'La', second: 'Mi', third: 'Si mineur' },
  { harmonica: 'Mi', first: 'Mi', second: 'Si', third: 'Fa♯ mineur' },
  { harmonica: 'Fa', first: 'Fa', second: 'Do', third: 'Sol mineur' },
  { harmonica: 'Si♭', first: 'Si♭', second: 'Fa', third: 'Do mineur' },
  { harmonica: 'Mi♭', first: 'Mi♭', second: 'Si♭', third: 'Fa mineur' }
]
