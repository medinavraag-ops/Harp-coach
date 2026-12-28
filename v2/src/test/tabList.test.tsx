import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TabList } from '../components/TabList'
import type { Tab } from '../types'

const tabs: Tab[] = [{
  label: 'Toutes les techniques',
  notes: [
    { h: 4, d: 'b' },
    { h: 4, d: 'd' },
    { h: 3, d: 'bd', b: 2 },
    { h: 8, d: 'bb', b: 1 },
    { h: 5, d: 'ob' },
    { h: 7, d: 'od' },
    { h: [1, 2, 3], d: 'd' },
    { h: 4, d: 'b', beats: 2 }
  ]
}]

describe('rendu coloré des tablatures', () => {
  it('applique une classe et une couleur à chaque technique', () => {
    const html = renderToString(<TabList tabs={tabs} />)
    expect(html).toContain('tab-note blow')
    expect(html).toContain('tab-note draw')
    expect(html).toContain('tab-note bend-draw')
    expect(html).toContain('tab-note bend-blow')
    expect(html).toContain('tab-note overblow')
    expect(html).toContain('tab-note overdraw')
    expect(html).toContain('tab-note draw chord')
  })

  it('affiche la légende, les accords condensés et les durées en exposant', () => {
    const html = renderToString(<TabList tabs={tabs} />)
    expect(html).toContain('tab-legend')
    expect(html).toContain('↑ Souffler')
    expect(html).toContain('↓ Aspirer')
    expect(html).toContain('1-3 Accord')
    expect(html).toContain('² Temps long')
    expect(html).toContain('↓1-3')
    expect(html).toContain('↓3♭♭')
    expect(html).toContain('↑4²')
    expect(html).toContain('2 temps')
  })
})
