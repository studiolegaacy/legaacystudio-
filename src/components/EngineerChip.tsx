'use client'

import { Engineer } from '@prisma/client'
import { ColorBadge } from './ColorBadge'

interface EngineerChipProps {
  engineer: Engineer
  selected: boolean
  onToggle: (selected: boolean) => void
}

export function EngineerChip({ engineer, selected, onToggle }: EngineerChipProps) {
  return (
    <button
      onClick={() => onToggle(!selected)}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${selected 
          ? 'bg-accent/20 text-accent border border-accent/30' 
          : 'bg-surface border border-divider text-muted hover:text-white hover:border-accent/50'
        }
      `}
    >
      <ColorBadge hex={engineer.colorHex} size="sm" />
      <span>{engineer.displayName}</span>
      {!engineer.isActive && (
        <span className="text-xs opacity-60">(inactif)</span>
      )}
    </button>
  )
}






