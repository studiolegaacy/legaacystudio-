'use client'

import { ChevronLeft, ChevronRight, Calendar, Clock } from 'lucide-react'
import { Button } from '@/components/Button'

interface SmallToolbarProps {
  currentDate: Date
  onDateChange: (date: Date) => void
  viewMode: 'day' | 'week' | 'month'
  onViewModeChange: (mode: 'day' | 'week' | 'month') => void
  timezone: string
  onTimezoneChange: (tz: string) => void
}

export function SmallToolbar({
  currentDate,
  onDateChange,
  viewMode,
  onViewModeChange,
  timezone,
  onTimezoneChange
}: SmallToolbarProps) {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const goToPrevious = () => {
    const newDate = new Date(currentDate)
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() - 1)
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7)
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1)
    }
    onDateChange(newDate)
  }

  const goToNext = () => {
    const newDate = new Date(currentDate)
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + 1)
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7)
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    onDateChange(newDate)
  }

  const isToday = () => {
    const today = new Date()
    return currentDate.toDateString() === today.toDateString()
  }

  return (
    <div className="bg-[--surface] border-b border-[--divider] p-4">
      <div className="flex items-center justify-between">
        {/* Left side - Navigation */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={goToPrevious}
              className="p-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={goToToday}
              className={`px-3 py-1 text-sm ${
                isToday() 
                  ? 'bg-accent/20 text-accent' 
                  : 'text-muted hover:text-white'
              }`}
            >
              Aujourd'hui
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={goToNext}
              className="p-2"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="text-lg font-semibold text-white">
            {formatDate(currentDate)}
          </div>
        </div>

        {/* Right side - View modes and timezone */}
        <div className="flex items-center gap-4">
          {/* View Mode Tabs */}
          <div className="flex items-center bg-[--bg] rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('day')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === 'day'
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-white'
              }`}
            >
              Jour
            </button>
            <button
              onClick={() => onViewModeChange('week')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === 'week'
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-white'
              }`}
            >
              Semaine
            </button>
            <button
              onClick={() => onViewModeChange('month')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === 'month'
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-white'
              }`}
            >
              Mois
            </button>
          </div>

          {/* Timezone Selector */}
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted" />
            <select
              value={timezone}
              onChange={(e) => onTimezoneChange(e.target.value)}
              className="bg-[--surface] border border-[--divider] rounded-lg px-3 py-1 text-sm text-white"
            >
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="America/Los_Angeles">America/Los_Angeles</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
