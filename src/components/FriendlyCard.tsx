'use client'

import { ReactNode } from 'react'

interface FriendlyCardProps {
  children: ReactNode
  title?: string
  subtitle?: string
  icon?: ReactNode
  className?: string
  variant?: 'default' | 'form' | 'announcement'
}

export function FriendlyCard({ 
  children, 
  title, 
  subtitle, 
  icon,
  className = '',
  variant = 'default'
}: FriendlyCardProps) {
  const baseClasses = "bg-card border border-divider rounded-xl shadow-lg backdrop-blur-sm"
  
  const variantClasses = {
    default: "p-6",
    form: "p-6 space-y-6",
    announcement: "p-5 space-y-4 hover:border-accent/20 transition-all duration-200"
  }

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {(title || subtitle || icon) && (
        <div className="flex items-start gap-3 mb-6">
          {icon && (
            <div className="flex-shrink-0 w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <span className="text-accent">{icon}</span>
            </div>
          )}
          <div className="flex-1">
            {title && (
              <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-muted">{subtitle}</p>
            )}
          </div>
        </div>
      )}
      {children}
    </div>
  )
}






