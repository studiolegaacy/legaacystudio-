interface BadgeProps {
  children: React.ReactNode
  variant: 'confirmed' | 'pending' | 'completed' | 'cancelled' | 'pinned' | 'mobile'
}

export function Badge({ children, variant }: BadgeProps) {
  const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border'
  
  const variantClasses = {
    confirmed: 'bg-green-500/15 text-green-400 border-green-500/30',
    pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    completed: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
    cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
    pinned: 'bg-green-500/15 text-green-400 border-green-500/30',
    mobile: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30'
  }

  return (
    <span className={`${baseClasses} ${variantClasses[variant]}`}>
      {children}
    </span>
  )
}
