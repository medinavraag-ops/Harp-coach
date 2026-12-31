import type { Direction, Tab, TabNote } from '../types'

export interface BluesScale {
  id: string
  name: string
  position: string
  degrees: string
  notes: string
  use: string
  tab: Tab
}

function note(h: number | number[], d: Direction, b?: number, beats?: number): TabNote {
  return { h, d, ...(b ? { b } : {}), ...(beats ? { beats } : {}) }
}

const blow = (h: number | number[], beats?: number) => note(h, 'b', undefined, beats)
const draw = (h: number | number[], beats?: number) => note(h, 'd', undefined, beats)
const bendDraw = (h: number, b: number) => note(h, 'bd', b)

export const BLUES_SCALES: BluesScale[] = [
  {
    id: 'g-major-pentatonic',
    name: 'Sol pentatonique majeure',
    position: '2e · cross harp',
    degrees: '1–2–3–5–6–8',
    notes: 'Sol La Si Ré Mi Sol',
    use: 'Folk, gospel et mélodies lumineux',
    tab: {
      label: 'Sol pentatonique majeure · deux octaves',
      notes: [draw(2), bendDraw(3, 2), draw(3), draw(4), blow(5), blow(6), draw(6), draw(7), draw(8), blow(8), blow(9)],
      hint: 'Degrés 1–2–3–5–6 puis 8–9–10–12–13–15. Le La grave est obtenu par le bend de deux demi-tons du trou 3 aspiré.'
    }
  },
  {
    id: 'g-minor-pentatonic',
    name: 'Sol pentatonique mineure',
    position: '2e · cross harp',
    degrees: '1–♭3–4–5–♭7–8',
    notes: 'Sol Si♭ Do Ré Fa Sol',
    use: 'Blues, rock et riffs mineurs',
    tab: {
      label: 'Sol pentatonique mineure · avec les notes graves',
      notes: [blow(1), draw(1), bendDraw(2, 2), draw(2), bendDraw(3, 1), blow(4), draw(4), draw(5), blow(6)],
      hint: 'Do–Ré–Fa grave puis Sol–Si♭–Do–Ré–Fa–Sol. Degrés 4–5–♭7–1–♭3–4–5–♭7–8.'
    }
  },
  {
    id: 'g-blues',
    name: 'Gamme de Sol blues',
    position: '2e · cross harp',
    degrees: '1–♭3–4–♭5–5–♭7–8',
    notes: 'Sol Si♭ Do Ré♭ Ré Fa Sol',
    use: 'Improvisation blues et tension sur la quinte baissée',
    tab: {
      label: 'Gamme de Sol blues · avec la quinte baissée',
      notes: [blow(1), draw(1), bendDraw(2, 2), draw(2), bendDraw(3, 1), blow(4), bendDraw(4, 1), draw(4), draw(5), blow(6)],
      hint: 'La gamme mineure pentatonique ajoute Ré♭ entre Do et Ré : c’est la quinte baissée, obtenue par le bend du trou 4 aspiré.'
    }
  },
  {
    id: 'd-blues',
    name: 'Gamme de Ré blues',
    position: '3e · position mineure',
    degrees: '1–♭3–4–♭5–5–♭7–8',
    notes: 'Ré Fa Sol La♭ La Do Ré',
    use: 'Blues mineur en 3e position sur harmonica en Do',
    tab: {
      label: 'Gamme de Ré blues · 3e position',
      notes: [draw(4), draw(5), blow(6), bendDraw(6, 1), draw(6), blow(7), draw(8)],
      hint: 'Ré–Fa–Sol–La♭–La–Do–Ré. La♭ est la quinte baissée, obtenue par le bend d’un demi-ton du trou 6 aspiré.'
    }
  }
]

export function scaleTab(id: string): Tab {
  const scale = BLUES_SCALES.find(item => item.id === id)
  if (!scale) throw new Error(`Gamme introuvable : ${id}`)
  return scale.tab
}
