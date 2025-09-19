'use client'

import { Clock, Users, Euro, Settings } from 'lucide-react'
import { Button } from '@/components/Button'

interface EventType {
  id: string
  name: string
  description: string
  duration_minutes: number
  buffer_before_minutes: number
  buffer_after_minutes: number
  price_cents: number
  color_hex: string
  is_active: boolean
  engineers_allowed: string[]
  min_notice_hours: number
  max_booking_days: number
}

interface Engineer {
  id: string
  name: string
  color_hex?: string
}

interface EventTypeCardProps {
  eventType: EventType
  isSelected: boolean
  onSelect: () => void
  engineers: Engineer[]
}

export function EventTypeCard({ eventType, isSelected, onSelect, engineers }: EventTypeCardProps) {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0 && mins > 0) {
      return `${hours}h${mins}min`
    } else if (hours > 0) {
      return `${hours}h`
    } else {
      return `${mins}min`
    }
  }

  const formatPrice = (cents: number) => {
    if (cents === 0) return 'Gratuit'
    return `${(cents / 100).toFixed(2)}€`
  }

  const allowedEngineers = engineers.filter(e => eventType.engineers_allowed.includes(e.id))

  return (
    <div
      className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'border-accent bg-accent/10'
          : 'border-divider bg-surface hover:border-accent/50'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: eventType.color_hex }}
          />
          <h3 className="font-medium text-white">{eventType.name}</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation()
            // TODO: Open edit modal
          }}
        >
          <Settings className="h-3 w-3" />
        </Button>
      </div>

      {eventType.description && (
        <p className="text-xs text-muted mb-3">{eventType.description}</p>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Clock className="h-3 w-3" />
          <span>{formatDuration(eventType.duration_minutes)}</span>
          {(eventType.buffer_before_minutes > 0 || eventType.buffer_after_minutes > 0) && (
            <span className="text-accent">
              (+{eventType.buffer_before_minutes + eventType.buffer_after_minutes}min buffer)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <Euro className="h-3 w-3" />
          <span>{formatPrice(eventType.price_cents)}</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <Users className="h-3 w-3" />
          <span>
            {allowedEngineers.length === 0 
              ? 'Tous les ingénieurs'
              : `${allowedEngineers.length} ingénieur${allowedEngineers.length > 1 ? 's' : ''}`
            }
          </span>
        </div>

        <div className="text-xs text-muted">
          <div>Notice min: {eventType.min_notice_hours}h</div>
          <div>Fenêtre max: {eventType.max_booking_days}j</div>
        </div>
      </div>

      {allowedEngineers.length > 0 && allowedEngineers.length < engineers.length && (
        <div className="mt-3 pt-3 border-t border-divider">
          <div className="flex flex-wrap gap-1">
            {allowedEngineers.map((engineer) => (
              <div
                key={engineer.id}
                className="flex items-center gap-1 px-2 py-1 bg-surface rounded text-xs"
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: engineer.color_hex || '#E22121' }}
                />
                <span>{engineer.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
