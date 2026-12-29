import { wakeLockMessage, wakeLockShortLabel, type WakeLockStatus } from '../lib/wakeLock'

interface WakeLockButtonProps {
  enabled: boolean
  status: WakeLockStatus
  onChange: (enabled: boolean) => void
}

export function WakeLockButton({ enabled, status, onChange }: WakeLockButtonProps) {
  const message = wakeLockMessage(status, enabled)
  const unsupported = status === 'unsupported'
  return (
    <button
      type="button"
      className="wake-lock-button"
      role="switch"
      aria-checked={enabled}
      aria-label={`Maintenir l’écran allumé. ${message}`}
      title={message}
      disabled={unsupported}
      onClick={() => onChange(!enabled)}
    >
      <span className="wake-lock-icon" aria-hidden="true">{status === 'active' && enabled ? '☀' : '☾'}</span>
      <span className="wake-lock-label">{wakeLockShortLabel(status, enabled)}</span>
    </button>
  )
}
