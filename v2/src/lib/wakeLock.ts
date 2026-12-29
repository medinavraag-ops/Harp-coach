import { useEffect, useState } from 'react'

export type WakeLockStatus = 'pending' | 'active' | 'inactive' | 'denied' | 'unsupported'

export interface ScreenWakeLockSentinel extends EventTarget {
  readonly released: boolean
  release: () => Promise<void>
}

export interface ScreenWakeLock {
  request: (type: 'screen') => Promise<ScreenWakeLockSentinel>
}

type NavigatorWithWakeLock = Navigator & { wakeLock?: ScreenWakeLock }

export function getScreenWakeLock(navigatorObject: Navigator): ScreenWakeLock | null {
  const wakeLock = (navigatorObject as NavigatorWithWakeLock).wakeLock
  return wakeLock && typeof wakeLock.request === 'function' ? wakeLock : null
}

export function wakeLockMessage(status: WakeLockStatus, enabled: boolean): string {
  if (status === 'unsupported') return 'Ce navigateur ne permet pas à HarpCoach de bloquer la mise en veille.'
  if (!enabled) return 'La mise en veille automatique est laissée libre.'
  if (status === 'active') return 'L’écran est maintenu allumé tant que HarpCoach reste visible.'
  if (status === 'pending') return 'Activation du maintien d’écran…'
  if (status === 'denied') return 'Le navigateur a refusé le maintien d’écran. Désactive puis réactive le réglage pour réessayer ; le mode économie d’énergie peut aussi le bloquer.'
  return 'Le maintien n’est pas actif actuellement. Il sera redemandé au prochain retour sur HarpCoach ; tu peux aussi désactiver puis réactiver le réglage.'
}

export function wakeLockShortLabel(status: WakeLockStatus, enabled: boolean): string {
  if (status === 'unsupported') return 'Veille non dispo'
  if (!enabled) return 'Veille auto off'
  if (status === 'active') return 'Écran éveillé'
  if (status === 'pending') return 'Activation…'
  if (status === 'denied') return 'Veille bloquée'
  return 'Veille auto'
}

export function useScreenWakeLock(enabled: boolean): WakeLockStatus {
  const [status, setStatus] = useState<WakeLockStatus>(enabled ? 'pending' : 'inactive')

  useEffect(() => {
    let cancelled = false
    let requesting = false
    let sentinel: ScreenWakeLockSentinel | null = null
    const wakeLock = getScreenWakeLock(navigator)

    if (!wakeLock) {
      setStatus('unsupported')
      return
    }
    if (!enabled) {
      setStatus('inactive')
      return
    }

    const release = async () => {
      const current = sentinel
      sentinel = null
      if (!current || current.released) return
      try {
        await current.release()
      } catch {}
    }

    const acquire = async () => {
      if (sentinel?.released) sentinel = null
      if (cancelled || requesting || sentinel || document.visibilityState !== 'visible') return
      requesting = true
      setStatus('pending')
      let next: ScreenWakeLockSentinel
      try {
        next = await wakeLock.request('screen')
      } catch {
        requesting = false
        if (!cancelled) setStatus('denied')
        return
      }
      requesting = false
      if (cancelled || document.visibilityState !== 'visible') {
        try {
          await next.release()
        } catch {}
        return
      }
      sentinel = next
      setStatus('active')
      next.addEventListener('release', () => {
        if (sentinel !== next) return
        sentinel = null
        if (!cancelled) setStatus('inactive')
      })
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void acquire()
      } else {
        void release()
        if (!cancelled) setStatus('inactive')
      }
    }
    const onPageHide = () => { void release() }
    const onPageShow = () => { void acquire() }

    setStatus('inactive')
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    void acquire()

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('pageshow', onPageShow)
      void release()
    }
  }, [enabled])

  return status
}
