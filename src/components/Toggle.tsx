'use client'

interface ToggleProps {
  isActive: boolean
  onToggle: (isActive: boolean) => void
  disabled?: boolean
}

export function Toggle({ isActive, onToggle, disabled = false }: ToggleProps) {
  return (
    <button
      onClick={() => onToggle(!isActive)}
      disabled={disabled}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
        ${isActive ? 'bg-accent' : 'bg-surface border border-divider'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
          ${isActive ? 'translate-x-6' : 'translate-x-1'}
        `}
      />
    </button>
  )
}