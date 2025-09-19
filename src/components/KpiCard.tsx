import { LucideIcon } from 'lucide-react'

interface KpiCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'accent'
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
  subtitle?: string
}

export function KpiCard({ 
  title, 
  value, 
  icon: Icon, 
  color = 'accent', 
  trend,
  subtitle 
}: KpiCardProps) {
  const colorClasses = {
    blue: 'bg-info',
    green: 'bg-success',
    red: 'bg-error',
    yellow: 'bg-warning',
    accent: 'bg-accent'
  }

  return (
    <div className="kpi-card animate-fade-in">
      <div className="flex items-center">
        <div className={`kpi-icon ${colorClasses[color]}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className="kpi-label">{title}</p>
          <p className="kpi-value">{value}</p>
          {subtitle && (
            <p className="text-xs text-text-secondary mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={`flex items-center mt-1 text-xs ${
              trend.positive ? 'text-success' : 'text-error'
            }`}>
              <span className="font-medium">
                {trend.positive ? '+' : ''}{trend.value}%
              </span>
              <span className="ml-1 text-text-secondary">{trend.label}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}







