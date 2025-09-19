'use client'

interface ColorBadgeProps {
  hex: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function ColorBadge({ hex, size = 'md', className = '' }: ColorBadgeProps) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6'
  }

  return (
    <div 
      className={`${sizeClasses[size]} rounded-full border border-white/20 ${className}`}
      style={{ backgroundColor: hex }}
      title={hex}
    />
  )
}






