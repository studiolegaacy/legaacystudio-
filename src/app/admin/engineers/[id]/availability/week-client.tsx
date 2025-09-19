'use client'

import { useState } from 'react'
import { Plus, Trash2, Clock } from 'lucide-react'

interface Engineer {
  id: string
  name: string
  hourly_rate: number
  color: string
  is_active: boolean
}

interface Availability {
  id: string
  engineer_id: string
  start_time: string
  end_time: string
  day_of_week: number
  is_available: boolean
}

interface WeekGridClientProps {
  engineer: Engineer
  availabilities: Availability[]
  selectedWeek: Date
  onAddAvailability: (dayOfWeek: number, startHour: number, duration: number) => Promise<boolean>
  onRemoveAvailability: (availabilityId: string) => Promise<boolean>
}

const DAYS = [
  'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'
]

const HOURS = Array.from({ length: 17 }, (_, i) => i + 8) // 8h to 24h

export function WeekGridClient({
  engineer,
  availabilities,
  selectedWeek,
  onAddAvailability,
  onRemoveAvailability
}: WeekGridClientProps) {
  const [selectedSlot, setSelectedSlot] = useState<{ day: number; hour: number } | null>(null)

  const getAvailabilityForSlot = (dayOfWeek: number, hour: number) => {
    return availabilities.find(a => 
      a.day_of_week === dayOfWeek && 
      new Date(a.start_time).getHours() <= hour && 
      new Date(a.end_time).getHours() > hour
    )
  }

  const handleSlotClick = (dayOfWeek: number, hour: number) => {
    const existing = getAvailabilityForSlot(dayOfWeek, hour)
    if (existing) {
      setSelectedSlot(null)
      return
    }

    setSelectedSlot({ day: dayOfWeek, hour })
  }

  const handleAddSlot = async (duration: number) => {
    if (!selectedSlot) return

    const success = await onAddAvailability(selectedSlot.day, selectedSlot.hour, duration)
    if (success) {
      setSelectedSlot(null)
    }
  }

  const handleRemoveSlot = async (availabilityId: string) => {
    await onRemoveAvailability(availabilityId)
  }

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="card">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Légende</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-success rounded"></div>
            <span className="text-sm text-text-secondary">Disponible</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-error rounded"></div>
            <span className="text-sm text-text-secondary">Occupé</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-warning rounded"></div>
            <span className="text-sm text-text-secondary">Sélectionné</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-card border border-divider rounded"></div>
            <span className="text-sm text-text-secondary">Libre</span>
          </div>
        </div>
      </div>

      {/* Week Grid */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left py-3 text-text-primary font-semibold w-20">Heure</th>
                {DAYS.map((day, index) => (
                  <th key={day} className="text-center py-3 text-text-primary font-semibold min-w-[120px]">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((hour) => (
                <tr key={hour}>
                  <td className="py-2 text-text-secondary text-sm text-center">
                    {hour}h
                  </td>
                  {DAYS.map((_, dayIndex) => {
                    const dayOfWeek = dayIndex + 1
                    const availability = getAvailabilityForSlot(dayOfWeek, hour)
                    const isSelected = selectedSlot?.day === dayOfWeek && selectedSlot?.hour === hour

                    return (
                      <td key={dayIndex} className="py-2 px-1">
                        <div
                          className={`w-full h-12 rounded-ios cursor-pointer transition-all duration-200 flex items-center justify-center ${
                            availability
                              ? availability.is_available
                                ? 'bg-success hover:bg-success/80'
                                : 'bg-error hover:bg-error/80'
                              : isSelected
                              ? 'bg-warning hover:bg-warning/80'
                              : 'bg-card border border-divider hover:bg-card-hover'
                          }`}
                          onClick={() => handleSlotClick(dayOfWeek, hour)}
                        >
                          {availability && !availability.is_available && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleRemoveSlot(availability.id)
                              }}
                              className="text-white hover:bg-black/20 p-1 rounded-ios transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                          
                          {isSelected && (
                            <div className="flex flex-col items-center space-y-1">
                              <Clock className="h-3 w-3 text-white" />
                              <div className="flex space-x-1">
                                {[2, 3, 4].map(duration => (
                                  <button
                                    key={duration}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleAddSlot(duration)
                                    }}
                                    className="bg-white/20 hover:bg-white/30 text-white text-xs px-1 py-0.5 rounded transition-colors"
                                  >
                                    {duration}h
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Instructions */}
      <div className="card bg-info/5 border-info/20">
        <h3 className="text-lg font-semibold text-info mb-2">Instructions</h3>
        <ul className="text-text-secondary space-y-1 text-sm">
          <li>• Cliquez sur une case vide pour ajouter une disponibilité</li>
          <li>• Sélectionnez la durée (2h minimum)</li>
          <li>• Les créneaux occupés apparaissent en rouge</li>
          <li>• Cliquez sur la poubelle pour supprimer un créneau</li>
        </ul>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Actions rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Matin (9h-12h)', days: [1, 2, 3, 4, 5], hours: [9, 10, 11] },
            { label: 'Après-midi (14h-17h)', days: [1, 2, 3, 4, 5], hours: [14, 15, 16] },
            { label: 'Soirée (18h-21h)', days: [1, 2, 3, 4, 5], hours: [18, 19, 20] },
            { label: 'Weekend', days: [6, 7], hours: [9, 10, 11, 14, 15, 16] }
          ].map((template, index) => (
            <button
              key={index}
              onClick={async () => {
                for (const day of template.days) {
                  for (const hour of template.hours) {
                    await onAddAvailability(day, hour, 1)
                  }
                }
              }}
              className="btn-secondary text-sm py-2"
            >
              {template.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}







