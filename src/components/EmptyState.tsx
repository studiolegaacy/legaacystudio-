'use client'

import { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  hint: string
  action?: ReactNode
  icon?: ReactNode
}

export function EmptyState({ title, hint, action, icon }: EmptyStateProps) {
  return (
    <div className="card text-center py-12">
      <div className="max-w-md mx-auto space-y-4">
        {icon && (
          <div className="flex justify-center text-muted">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
          <p className="text-muted text-sm">{hint}</p>
        </div>
        {action && (
          <div className="pt-2">
            {action}
          </div>
        )}
      </div>
    </div>
  )
}






