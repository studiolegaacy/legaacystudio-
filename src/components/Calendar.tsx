'use client'

import { useState, useEffect, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { DateSelectArg, EventClickArg, EventDropArg, EventResizeArg } from '@fullcalendar/core'
import { Engineer, Booking } from '@prisma/client'
import { BookingModal } from './BookingModal'
import { EngineerChip } from './EngineerChip'
import { ColorBadge } from './ColorBadge'
import { Calendar, Filter, Eye, EyeOff } from 'lucide-react'

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  engineerId: string
  engineer?: {
    id: string
    displayName: string
    colorHex: string
  }
  type: 'booking' | 'timeoff'
  status?: string
  backgroundColor?: string
  borderColor?: string
  extendedProps?: any
}

interface CalendarProps {
  engineers: Engineer[]
  onBookingCreate?: (booking: Partial<Booking>) => void
  onBookingUpdate?: (id: string, updates: Partial<Booking>) => void
  onBookingDelete?: (id: string) => void
}

export function Calendar({ engineers, onBookingCreate, onBookingUpdate, onBookingDelete }: CalendarProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEngineers, setSelectedEngineers] = useState<string[]>(engineers.map(e => e.id))
  const [showTimeOff, setShowTimeOff] = useState(true)
  const [selectedRange, setSelectedRange] = useState<DateSelectArg | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const calendarRef = useRef<FullCalendar>(null)

  // Mock events for demo
  const mockEvents = [
    {
      id: '1',
      title: 'Session avec Client A',
      start: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      end: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
      engineerId: '1',
      engineer: engineers.find(e => e.id === '1'),
      type: 'booking' as const,
      status: 'CONFIRMED',
      backgroundColor: '#FF6B6B',
      borderColor: '#FF6B6B',
      extendedProps: {
        customerName: 'Client A',
        customerPhone: '+33 6 12 34 56 78',
        customerEmail: 'clienta@example.com',
        notes: 'Session d\'enregistrement hip-hop'
      }
    },
    {
      id: '2',
      title: 'Session avec Client B',
      start: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // Day after tomorrow
      end: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000).toISOString(),
      engineerId: '2',
      engineer: engineers.find(e => e.id === '2'),
      type: 'booking' as const,
      status: 'PENDING',
      backgroundColor: '#4ECDC4',
      borderColor: '#4ECDC4',
      extendedProps: {
        customerName: 'Client B',
        customerPhone: '+33 6 98 76 54 32',
        customerEmail: 'clientb@example.com',
        notes: 'Mix et mastering'
      }
    }
  ]

  // Fetch calendar events
  const fetchEvents = async () => {
    try {
      setLoading(true)
      // Use mock events for demo
      setEvents(mockEvents)
    } catch (error) {
      console.error('Error fetching calendar events:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [selectedEngineers, showTimeOff])

  // Handle date selection (create new booking)
  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedRange(selectInfo)
    setShowBookingModal(true)
  }

  // Handle event click (edit booking)
  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event
    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.start?.toISOString() || '',
      end: event.end?.toISOString() || '',
      engineerId: event.extendedProps?.engineerId || '',
      engineer: event.extendedProps?.engineer,
      type: event.extendedProps?.type || 'booking',
      status: event.extendedProps?.status,
      extendedProps: event.extendedProps
    })
    setShowBookingModal(true)
  }

  // Handle event drop (reschedule booking) - Demo mode
  const handleEventDrop = async (dropInfo: EventDropArg) => {
    const event = dropInfo.event
    const newStart = event.start?.toISOString()
    const newEnd = event.end?.toISOString()

    if (!newStart || !newEnd) return

    // Demo mode - just log the action
    console.log('Booking moved:', event.id, { newStart, newEnd })
    onBookingUpdate?.(event.id, {
      dateStart: new Date(newStart),
      dateEnd: new Date(newEnd)
    })
  }

  // Handle event resize (change duration) - Demo mode
  const handleEventResize = async (resizeInfo: EventResizeArg) => {
    const event = resizeInfo.event
    const newEnd = event.end?.toISOString()

    if (!newEnd) return

    // Demo mode - just log the action
    console.log('Booking resized:', event.id, { newEnd })
    onBookingUpdate?.(event.id, {
      dateEnd: new Date(newEnd)
    })
  }

  // Filter events based on selected engineers and time-off visibility
  const filteredEvents = events.filter(event => {
    if (!selectedEngineers.includes(event.engineerId)) return false
    if (!showTimeOff && event.type === 'timeoff') return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Calendar Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="h-6 w-6 text-accent" />
            Planning
          </h2>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted" />
            <span className="text-sm text-muted">Filtres:</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTimeOff(!showTimeOff)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
              showTimeOff 
                ? 'bg-accent/20 text-accent border border-accent/30' 
                : 'bg-surface border border-divider text-muted hover:text-white'
            }`}
          >
            {showTimeOff ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {showTimeOff ? 'Masquer congés' : 'Afficher congés'}
          </button>
        </div>
      </div>

      {/* Engineer Filters */}
      <div className="flex flex-wrap gap-2">
        {engineers.map(engineer => (
          <EngineerChip
            key={engineer.id}
            engineer={engineer}
            selected={selectedEngineers.includes(engineer.id)}
            onToggle={(selected) => {
              if (selected) {
                setSelectedEngineers([...selectedEngineers, engineer.id])
              } else {
                setSelectedEngineers(selectedEngineers.filter(id => id !== engineer.id))
              }
            }}
          />
        ))}
      </div>

      {/* Calendar */}
      <div className="bg-card border border-divider rounded-xl p-6">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          initialView="timeGridWeek"
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          events={filteredEvents}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          height="auto"
          slotMinTime="08:00:00"
          slotMaxTime="20:00:00"
          slotDuration="00:30:00"
          slotLabelInterval="01:00:00"
          allDaySlot={false}
          nowIndicator={true}
          eventContent={(eventInfo) => {
            const event = eventInfo.event
            const engineer = event.extendedProps?.engineer
            
            return (
              <div className="flex items-center gap-2 p-1 rounded text-xs">
                <ColorBadge hex={engineer?.colorHex || '#6B7280'} size="sm" />
                <span className="truncate">{event.title}</span>
              </div>
            )
          }}
          eventBackgroundColor={(event) => event.extendedProps?.engineer?.colorHex || '#6B7280'}
          eventBorderColor={(event) => event.extendedProps?.engineer?.colorHex || '#6B7280'}
          loading={loading}
          locale="fr"
          buttonText={{
            today: 'Aujourd\'hui',
            month: 'Mois',
            week: 'Semaine',
            day: 'Jour'
          }}
        />
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false)
            setSelectedRange(null)
            setSelectedEvent(null)
          }}
          engineers={engineers}
          selectedRange={selectedRange}
          selectedEvent={selectedEvent}
          onSave={async (bookingData) => {
            try {
              if (selectedEvent) {
                // Update existing booking
                const response = await fetch(`/api/bookings/${selectedEvent.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(bookingData)
                })
                
                if (response.ok) {
                  onBookingUpdate?.(selectedEvent.id, bookingData)
                  await fetchEvents()
                }
              } else {
                // Create new booking
                const response = await fetch('/api/bookings', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(bookingData)
                })
                
                if (response.ok) {
                  onBookingCreate?.(bookingData)
                  await fetchEvents()
                }
              }
              
              setShowBookingModal(false)
              setSelectedRange(null)
              setSelectedEvent(null)
            } catch (error) {
              console.error('Error saving booking:', error)
            }
          }}
          onDelete={selectedEvent ? async () => {
            try {
              const response = await fetch(`/api/bookings/${selectedEvent.id}`, {
                method: 'DELETE'
              })
              
              if (response.ok) {
                onBookingDelete?.(selectedEvent.id)
                await fetchEvents()
                setShowBookingModal(false)
                setSelectedEvent(null)
              }
            } catch (error) {
              console.error('Error deleting booking:', error)
            }
          } : undefined}
        />
      )}
    </div>
  )
}
