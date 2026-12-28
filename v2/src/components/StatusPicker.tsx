import { STATUSES } from '../data'

interface StatusPickerProps {
  value: number
  onChange: (status: number) => void
  label?: string
}

export function StatusPicker({ value, onChange, label = 'Niveau de maîtrise' }: StatusPickerProps) {
  return (
    <div className="status-picker" role="group" aria-label={label}>
      {STATUSES.map((status, index) => (
        <button
          key={status.label}
          type="button"
          className={value === index ? 'status-button active' : 'status-button'}
          style={{ '--status-color': status.color, '--status-bg': status.bg } as React.CSSProperties}
          aria-pressed={value === index}
          onClick={() => onChange(index)}
        >
          <span aria-hidden="true">{status.emoji}</span>
          <span>{status.label}</span>
        </button>
      ))}
    </div>
  )
}

export function StatusBadge({ status }: { status: number }) {
  const current = STATUSES[Math.min(4, Math.max(0, status))]
  return (
    <span className="status-badge" style={{ color: current.color, backgroundColor: current.bg }}>
      <span aria-hidden="true">{current.emoji}</span>
      {current.label}
    </span>
  )
}
