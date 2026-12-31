import { useEffect, useId, useRef } from 'react'
import type { Song } from '../types'
import { TabList } from './TabList'

interface SongTabModalProps {
  song: Song | null
  onClose: () => void
  onOpenSong?: (id: string) => void
}

const focusableSelector = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

export function SongTabModal({ song, onClose, onOpenSong }: SongTabModalProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!song) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
        .filter(element => element.offsetParent !== null)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [song, onClose])

  if (!song) return null

  return (
    <div className="tab-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="tab-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
        <div className="tab-modal-header">
          <div>
            <span className="eyebrow">Tablature du morceau lié</span>
            <h3 id={titleId}>{song.title}</h3>
            {song.artist && <p>{song.artist}</p>}
          </div>
          <button ref={closeRef} type="button" className="close-button static" onClick={onClose} aria-label={`Fermer la tablature de ${song.title}`}>×</button>
        </div>
        <TabList tabs={song.tabs ?? []} glossary />
        <div className="tab-modal-actions">
          {onOpenSong && <button type="button" className="button primary" onClick={() => { onClose(); onOpenSong(song.id) }}>Ouvrir la fiche de {song.title}</button>}
          <button type="button" className="button secondary" onClick={onClose}>Fermer la fenêtre</button>
        </div>
      </div>
    </div>
  )
}
