'use client'

import { ReactNode } from 'react'

interface PremiumFormCardProps {
  children: ReactNode
  title?: string
  subtitle?: string
  icon?: ReactNode
  footer?: ReactNode
}

export function PremiumFormCard({ 
  children, 
  title, 
  subtitle, 
  icon,
  footer
}: PremiumFormCardProps) {
  return (
    <div className="bg-card border border-divider rounded-xl shadow-xl backdrop-blur-sm overflow-hidden">
      {/* Header */}
      {(title || subtitle || icon) && (
        <div className="px-6 py-4 border-b border-divider bg-surface/20">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                <span className="text-accent">{icon}</span>
              </div>
            )}
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-white">{title}</h3>
              )}
              {subtitle && (
                <p className="text-sm text-muted mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-6 space-y-6">
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="px-6 py-4 border-t border-divider bg-surface/10">
          {footer}
        </div>
      )}
    </div>
  )
}






