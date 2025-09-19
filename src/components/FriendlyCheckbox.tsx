'use client'

import { ReactNode } from 'react'

interface FriendlyCheckboxProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  icon?: ReactNode
  hint?: string
  description?: string
}

export function FriendlyCheckbox({ 
  label, 
  checked, 
  onChange, 
  icon,
  hint,
  description
}: FriendlyCheckboxProps) {
  return (
    <div className="space-y-2">
      <label className="flex items-start gap-3 cursor-pointer group">
        <div className="relative mt-0.5">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="sr-only"
          />
          <div className={`
            w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center
            ${checked 
              ? 'bg-accent border-accent' 
              : 'border-divider bg-surface/30 group-hover:border-accent/50'
            }
          `}>
            {checked && (
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {icon && <span className="text-accent">{icon}</span>}
            <span className="text-sm font-medium text-white group-hover:text-accent/80 transition-colors">
              {label}
            </span>
          </div>
          {description && (
            <p className="text-xs text-muted/80 mt-1">{description}</p>
          )}
          {hint && (
            <p className="text-xs text-muted/60 mt-1 flex items-center gap-1">
              💡 {hint}
            </p>
          )}
        </div>
      </label>
    </div>
  )
}






