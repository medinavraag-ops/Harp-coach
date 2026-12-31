import { BLUES_BARS } from '../data'
import type { BluesBar } from '../types'

export type BluesVariant = 'standard' | 'quick-iv'

export function bluesBarsForVariant(variant: BluesVariant): BluesBar[] {
  return BLUES_BARS.map(bar => variant === 'quick-iv' && bar.n === 2
    ? { ...bar, degree: 'IV', chord: 'Do', key: 'C', home: 'Blow 4' }
    : bar)
}
