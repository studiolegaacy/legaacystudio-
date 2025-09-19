'use client'

import { useState, useEffect } from 'react'
import { Calendar, Clock, Users, Filter, Settings } from 'lucide-react'
import { EventTypeCard } from './EventTypeCard'
import { DayGrid } from './DayGrid'
import { WeekGrid } from './WeekGrid'
import { SmallToolbar } from './SmallToolbar'
import { BookingDrawer } from './BookingDrawer'
import { Button } from '@/components/Button'

interface Engineer {
  id: string
  name: string
  email?: string
  is_active: boolean
  color_hex?: string
}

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

interface Booking {
  id: string
  client_name: string
  client_email?: string
  client_phone?: string
  engineer_id: string
  start_time: string
  end_time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  engineer?: { name: string; color_hex?: string }
  event_type?: EventType
}

type ViewMode = 'day' | 'week' | 'month'

export function CalendarShell() {
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [selectedEngineers, setSelectedEngineers] = useState<string[]>([])
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('day')
  const [timezone, setTimezone] = useState('Europe/Paris')
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false)
  const [isBookingDrawerOpen, setIsBookingDrawerOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<{
    start: Date
    end: Date
    engineerId: string
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [engineersRes, eventTypesRes] = await Promise.all([
        fetch('/api/engineers'),
        fetch('/api/event-types')
      ])

      if (engineersRes.ok) {
        const engineersData = await engineersRes.json()
        setEngineers(engineersData.filter((e: Engineer) => e.is_active))
        setSelectedEngineers(engineersData.filter((e: Engineer) => e.is_active).map((e: Engineer) => e.id))
      }

      if (eventTypesRes.ok) {
        const eventTypesData = await eventTypesRes.json()
        setEventTypes(eventTypesData.filter((et: EventType) => et.is_active))
        if (eventTypesData.length > 0) {
          setSelectedEventType(eventTypesData[0])
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSlotClick = (start: Date, end: Date, engineerId: string) => {
    if (!selectedEventType) return
    
    setSelectedSlot({ start, end, engineerId })
    setIsBookingDrawerOpen(true)
  }

  const handleBookingSave = async (bookingData: any) => {
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })

      if (response.ok) {
        setIsBookingDrawerOpen(false)
        setSelectedSlot(null)
        // Refresh calendar data
        return true
      }
      return false
    } catch (error) {
      console.error('Error creating booking:', error)
      return false
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[--bg]">
      {/* Left Sidebar - Event Types & Filters */}
      <div className="w-80 bg-[--surface] border-r border-[--divider] flex flex-col">
        <div className="p-6 border-b border-[--divider]">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-accent" />
            Types d'événements
          </h2>
          
          <div className="space-y-3">
            {eventTypes.map((eventType) => (
              <EventTypeCard
                key={eventType.id}
                eventType={eventType}
                isSelected={selectedEventType?.id === eventType.id}
                onSelect={() => setSelectedEventType(eventType)}
                engineers={engineers}
              />
            ))}
          </div>
        </div>

        <div className="p-6 border-b border-[--divider]">
          <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Filter className="h-4 w-4 text-accent" />
            Filtres
          </h3>
          
          <div className="space-y-4">
            {/* Engineer Filter */}
            <div>
              <label className="text-xs text-muted mb-2 block">Ingénieurs</label>
              <div className="space-y-2">
                {engineers.map((engineer) => (
                  <label key={engineer.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedEngineers.includes(engineer.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEngineers([...selectedEngineers, engineer.id])
                        } else {
                          setSelectedEngineers(selectedEngineers.filter(id => id !== engineer.id))
                        }
                      }}
                      className="rounded border-divider"
                    />
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: engineer.color_hex || '#E22121' }}
                    />
                    <span>{engineer.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Show Only Available Toggle */}
            <div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showOnlyAvailable}
                  onChange={(e) => setShowOnlyAvailable(e.target.checked)}
                  className="rounded border-divider"
                />
                <span>Montrer seulement les dispos</span>
              </label>
            </div>

            {/* Timezone Selector */}
            <div>
              <label className="text-xs text-muted mb-2 block">Fuseau horaire</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-divider rounded-lg text-sm text-white"
              >
                <option value="Europe/Paris">Europe/Paris</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6">
          <Button
            onClick={() => setIsBookingDrawerOpen(true)}
            className="w-full flex items-center gap-2"
          >
            <Calendar className="h-4 w-4" />
            Nouvelle réservation
          </Button>
        </div>
      </div>

      {/* Right Side - Calendar */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <SmallToolbar
          currentDate={currentDate}
          onDateChange={setCurrentDate}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          timezone={timezone}
          onTimezoneChange={setTimezone}
        />

        {/* Calendar Grid */}
        <div className="flex-1 overflow-auto">
          {viewMode === 'day' && (
            <DayGrid
              date={currentDate}
              engineers={engineers.filter(e => selectedEngineers.includes(e.id))}
              selectedEventType={selectedEventType}
              onSlotClick={handleSlotClick}
              timezone={timezone}
              showOnlyAvailable={showOnlyAvailable}
            />
          )}
          {viewMode === 'week' && (
            <WeekGrid
              date={currentDate}
              engineers={engineers.filter(e => selectedEngineers.includes(e.id))}
              selectedEventType={selectedEventType}
              onSlotClick={handleSlotClick}
              timezone={timezone}
              showOnlyAvailable={showOnlyAvailable}
            />
          )}
          {viewMode === 'month' && (
            <div className="p-6 text-center text-muted">
              Vue mois en cours de développement
            </div>
          )}
        </div>
      </div>

      {/* Booking Drawer */}
      <BookingDrawer
        isOpen={isBookingDrawerOpen}
        onClose={() => {
          setIsBookingDrawerOpen(false)
          setSelectedSlot(null)
        }}
        onSave={handleBookingSave}
        selectedSlot={selectedSlot}
        selectedEventType={selectedEventType}
        engineers={engineers}
        eventTypes={eventTypes}
      />
    </div>
  )
}
