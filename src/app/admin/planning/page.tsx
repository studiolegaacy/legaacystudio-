'use client'

import { useState } from 'react'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { PageHeader } from '@/components/PageHeader'
import { Calendar, Clock, User, Plus, Trash2, Edit3, Save, X } from 'lucide-react'

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8) // 8h à 21h

// Mock data
const mockEngineers = [
  { id: '1', name: 'Ghost', email: 'ghost@leegacystudio.com', phone: '+33 6 12 34 56 78', is_active: true },
  { id: '2', name: 'Bony', email: 'bony@leegacystudio.com', phone: '+33 6 87 65 43 21', is_active: true },
  { id: '3', name: 'May', email: 'may@leegacystudio.com', phone: '+33 6 98 76 54 32', is_active: true },
  { id: '4', name: 'Waza', email: 'waza@leegacystudio.com', phone: '+33 6 11 22 33 44', is_active: true }
]

export default function PlanningPage() {
  const [selectedWeek, setSelectedWeek] = useState(new Date())
  const [selectedEngineer, setSelectedEngineer] = useState<string>('1')
  const [availabilities, setAvailabilities] = useState<{[key: string]: boolean}>({})
  const [bookings, setBookings] = useState<{[key: string]: any}>({})

  const getWeekDates = (date: Date) => {
    const start = new Date(date)
    start.setDate(date.getDate() - date.getDay() + 1) // Lundi
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      return day
    })
  }

  const weekDates = getWeekDates(selectedWeek)

  const isSlotAvailable = (day: number, hour: number) => {
    const key = `${selectedEngineer}-${day}-${hour}`
    return availabilities[key] || false
  }

  const isSlotBooked = (day: number, hour: number) => {
    const key = `${selectedEngineer}-${day}-${hour}`
    return bookings[key] || false
  }

  const handleToggleAvailability = (day: number, hour: number) => {
    const key = `${selectedEngineer}-${day}-${hour}`
    setAvailabilities(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(selectedWeek)
    newWeek.setDate(selectedWeek.getDate() + (direction === 'next' ? 7 : -7))
    setSelectedWeek(newWeek)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Planning & Disponibilités" 
          subtitle="Gérez les créneaux disponibles de vos ingénieurs"
        />
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Nouvelle réservation
        </Button>
      </div>

      {/* Week Navigation */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigateWeek('prev')}
            >
              ← Semaine précédente
            </Button>
            <h3 className="text-lg font-semibold">
              {weekDates[0].toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </h3>
            <Button
              variant="outline"
              onClick={() => navigateWeek('next')}
            >
              Semaine suivante →
            </Button>
          </div>
          <Button
            variant="outline"
            onClick={() => setSelectedWeek(new Date())}
          >
            Cette semaine
          </Button>
        </div>
      </Card>

      {/* Engineer Selection */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <span className="font-medium">Ingénieur :</span>
          <select
            value={selectedEngineer}
            onChange={(e) => setSelectedEngineer(e.target.value)}
            className="input"
          >
            {mockEngineers.map(engineer => (
              <option key={engineer.id} value={engineer.id}>
                {engineer.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Planning Grid */}
      <Card className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="w-16 p-2 text-sm font-medium text-muted">Heure</th>
                {weekDates.map((date, index) => (
                  <th key={index} className="w-32 p-2 text-center">
                    <div className="text-sm font-medium">{DAYS[index]}</div>
                    <div className="text-xs text-muted">{date.getDate()}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map(hour => (
                <tr key={hour}>
                  <td className="p-2 text-sm text-muted text-center">
                    {hour}h
                  </td>
                  {weekDates.map((date, dayIndex) => {
                    const isAvailable = isSlotAvailable(dayIndex, hour)
                    const isBooked = isSlotBooked(dayIndex, hour)

                    return (
                      <td key={dayIndex} className="p-1">
                        <div className="h-12 border border-divider rounded-lg relative group">
                          {isBooked ? (
                            <div className="h-full bg-accent/20 border border-accent/30 rounded-lg flex items-center justify-center">
                              <div className="text-xs text-center">
                                <div className="font-medium">Réservé</div>
                              </div>
                            </div>
                          ) : isAvailable ? (
                            <div className="h-full bg-success/20 border border-success/30 rounded-lg flex items-center justify-center">
                              <div className="text-xs text-success font-medium">Disponible</div>
                            </div>
                          ) : (
                            <div className="h-full bg-surface/50 border border-divider rounded-lg flex items-center justify-center">
                              <div className="text-xs text-muted">Indisponible</div>
                            </div>
                          )}

                          {/* Action buttons */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            {!isBooked && (
                              <div className="flex gap-1">
                                {!isAvailable ? (
                                  <Button
                                    size="sm"
                                    onClick={() => handleToggleAvailability(dayIndex, hour)}
                                    className="h-6 px-2 text-xs"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleToggleAvailability(dayIndex, hour)}
                                    className="h-6 px-2 text-xs"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Legend */}
      <Card className="p-4">
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-success/20 border border-success/30 rounded"></div>
            <span>Disponible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-accent/20 border border-accent/30 rounded"></div>
            <span>Réservé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-surface/50 border border-divider rounded"></div>
            <span>Indisponible</span>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Actions rapides</h3>
        <div className="flex gap-4">
          <Button className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Générer cette semaine
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Modèles récurrents
          </Button>
        </div>
      </Card>
    </div>
  )
}