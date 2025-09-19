'use client'

import { ReactNode } from 'react'

interface FriendlyInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  icon?: ReactNode
  hint?: string
  type?: 'text' | 'email' | 'url'
}

export function FriendlyInput({ 
  label, 
  value, 
  onChange, 
  placeholder, 
  required = false, 
  icon,
  hint,
  type = 'text'
}: FriendlyInputProps) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-white">
        {icon && <span className="text-accent">{icon}</span>}
        {label}
        {required && <span className="text-accent">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-3 bg-surface/50 border border-divider rounded-xl text-white placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 hover:bg-surface/70"
      />
      {hint && (
        <p className="text-xs text-muted/80 flex items-center gap-1">
          💡 {hint}
        </p>
      )}
    </div>
  )
}






