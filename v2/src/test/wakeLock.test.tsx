import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { WakeLockButton } from '../components/WakeLockButton'
import { getScreenWakeLock, wakeLockMessage, wakeLockShortLabel } from '../lib/wakeLock'

const noop = () => undefined

describe('maintien de l’écran allumé', () => {
  it('détecte l’API Screen Wake Lock sans la supposer disponible', () => {
    expect(getScreenWakeLock({} as Navigator)).toBeNull()
    expect(getScreenWakeLock({ wakeLock: {} } as unknown as Navigator)).toBeNull()
    const request = async () => { throw new Error('Test') }
    const navigatorWithWakeLock = { wakeLock: { request } } as unknown as Navigator
    expect(getScreenWakeLock(navigatorWithWakeLock)?.request).toBe(request)
  })

  it('distingue le verrou actif, le choix désactivé, le refus et l’absence de support', () => {
    expect(wakeLockMessage('active', true)).toContain('maintenu allumé')
    expect(wakeLockMessage('inactive', false)).toContain('laissée libre')
    expect(wakeLockMessage('denied', true)).toContain('refusé')
    expect(wakeLockMessage('unsupported', true)).toContain('ne permet pas')
    expect(wakeLockShortLabel('active', true)).toBe('Écran éveillé')
    expect(wakeLockShortLabel('inactive', false)).toBe('Veille auto off')
    expect(wakeLockShortLabel('unsupported', true)).toBe('Veille non dispo')
  })

  it('affiche une commande accessible avec son état et son explication', () => {
    const active = renderToString(<WakeLockButton enabled status="active" onChange={noop} />)
    expect(active).toContain('role="switch"')
    expect(active).toContain('aria-checked="true"')
    expect(active).toContain('Écran éveillé')
    expect(active).toContain('Maintenir l’écran allumé')

    const unsupported = renderToString(<WakeLockButton enabled status="unsupported" onChange={noop} />)
    expect(unsupported).toContain('disabled=""')
    expect(unsupported).toContain('Veille non dispo')
    expect(unsupported).toContain('Ce navigateur ne permet pas')
  })
})
