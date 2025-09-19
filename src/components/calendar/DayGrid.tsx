'use client'

import { useState, useEffect } from 'react'
import { Clock, User, Phone, Mail } from 'lucide-react'

interface Engineer {
  id: string
  name: string
  color_hex?: string
}

interface EventType {
  id: string
  name: string
  duration_minutes: number
  buffer_before_minutes: number
  buffer_after_minutes: number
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
}

interface TimeSlot {
  time: string
  available: boolean
  datetime: string
}

interface DayGridProps {
  date: Date
  engineers: Engineer[]
  selectedEventType: EventType | null
  onSlotClick: (start: Date, end: Date, engineerId: string) => void
  timezone: string
  showOnlyAvailable: boolean
}

export function DayGrid({
  date,
  engineers,
  selectedEventType,
  onSlotClick,
  timezone,
  showOnlyAvailable
}: DayGridProps) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [availability, setAvailability] = useState<Record<string, TimeSlot[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDayData()
  }, [date, engineers, timezone])

  const fetchDayData = async () => {
    try {
      setLoading(true)
      const dateStr = date.toISOString().split('T')[0]
      
      // Fetch bookings for the day
      const bookingsRes = await fetch(`/api/calendar/day?date=${dateStr}&engineers=${engineers.map(e => e.id).join(',')}`)
      if (bookingsRes.ok) {
        const data = await bookingsRes.json()
        setBookings(data.bookings || [])
        setAvailability(data.availability || {})
      }
    } catch (error) {
      console.error('Error fetching day data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTimeSlots = () => {
    const slots = []
    for (let hour = 8; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        slots.push(time)
      }
    }
    return slots
  }

  const timeSlots = generateTimeSlots()

  const getSlotStatus = (engineerId: string, time: string) => {
    const engineerAvailability = availability[engineerId] || []
    const slot = engineerAvailability.find(s => s.time === time)
    
    if (!slot) return 'unavailable'
    if (!slot.available) return 'unavailable'
    
    // Check if there's a booking at this time
    const slotDateTime = new Date(`${date.toISOString().split('T')[0]}T${time}:00`)
    const hasBooking = bookings.some(booking => {
      const start = new Date(booking.start_time)
      const end = new Date(booking.end_time)
      return booking.engineer_id === engineerId && 
             slotDateTime >= start && 
             slotDateTime < end
    })
    
    if (hasBooking) return 'booked'
    return 'available'
  }

  const getBookingAtSlot = (engineerId: string, time: string) => {
    const slotDateTime = new Date(`${date.toISOString().split('T')[0]}T${time}:00`)
    return bookings.find(booking => {
      const start = new Date(booking.start_time)
      const end = new Date(booking.end_time)
      return booking.engineer_id === engineerId && 
             slotDateTime >= start && 
             slotDateTime < end
    })
  }

  const canBookSlot = (engineerId: string, time: string) => {
    if (!selectedEventType) return false
    
    // Check if engineer is allowed for this event type
    if (selectedEventType.engineers_allowed.length > 0 && 
        !selectedEventType.engineers_allowed.includes(engineerId)) {
      return false
    }
    
    // Check minimum notice
    const slotDateTime = new Date(`${date.toISOString().split('T')[0]}T${time}:00`)
    const now = new Date()
    const minNotice = selectedEventType.min_notice_hours * 60 * 60 * 1000
    if (slotDateTime.getTime() - now.getTime() < minNotice) {
      return false
    }
    
    // Check maximum booking window
    const maxBooking = selectedEventType.max_booking_days * 24 * 60 * 60 * 1000
    if (slotDateTime.getTime() - now.getTime() > maxBooking) {
      return false
    }
    
    return true
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500/20 border-green-500/30 hover:bg-green-500/30'
      case 'booked': return 'bg-red-500/20 border-red-500/30'
      case 'unavailable': return 'bg-gray-500/10 border-gray-500/20'
      default: return 'bg-gray-500/10 border-gray-500/20'
    }
  }

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-400'
      case 'booked': return 'text-red-400'
      case 'unavailable': return 'text-gray-500'
      default: return 'text-gray-500'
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
    <div className="flex-1 overflow-auto">
      <div className="min-w-full">
        {/* Header with engineer names */}
        <div className="sticky top-0 bg-[--surface] border-b border-[--divider] z-10">
          <div className="flex">
            <div className="w-24 p-3 border-r border-[--divider]">
              <span className="text-sm text-muted">Heure</span>
            </div>
            {engineers.map((engineer) => (
              <div key={engineer.id} className="flex-1 p-3 border-r border-[--divider] last:border-r-0">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: engineer.color_hex || '#E22121' }}
                  />
                  <span className="text-sm font-medium text-white">{engineer.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Time slots grid */}
        <div className="bg-[--bg]">
          {timeSlots.map((time) => (
            <div key={time} className="flex border-b border-[--divider] hover:bg-[--surface]/50">
              {/* Time column */}
              <div className="w-24 p-3 border-r border-[--divider] bg-[--surface]">
                <span className="text-sm text-muted">{time}</span>
              </div>
              
              {/* Engineer columns */}
              {engineers.map((engineer) => {
                const status = getSlotStatus(engineer.id, time)
                const booking = getBookingAtSlot(engineer.id, time)
                const canBook = canBookSlot(engineer.id, time)
                
                if (showOnlyAvailable && status !== 'available') {
                  return (
                    <div key={engineer.id} className="flex-1 p-3 border-r border-[--divider] last:border-r-0">
                      {/* Empty slot */}
                    </div>
                  )
                }
                
                return (
                  <div key={engineer.id} className="flex-1 p-1 border-r border-[--divider] last:border-r-0">
                    {booking ? (
                      /* Booked slot */
                      <div className="p-2 rounded bg-red-500/20 border border-red-500/30">
                        <div className="text-xs text-red-400 font-medium">
                          {booking.client_name}
                        </div>
                        <div className="text-xs text-red-300">
                          {new Date(booking.start_time).toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })} - {new Date(booking.end_time).toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                        <div className="text-xs text-red-300 capitalize">
                          {booking.status}
                        </div>
                        {booking.notes && (
                          <div className="text-xs text-red-200 mt-1 truncate">
                            {booking.notes}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Available/Unavailable slot */
                      <button
                        onClick={() => {
                          if (canBook && selectedEventType) {
                            const start = new Date(`${date.toISOString().split('T')[0]}T${time}:00`)
                            const end = new Date(start.getTime() + selectedEventType.duration_minutes * 60000)
                            onSlotClick(start, end, engineer.id)
                          }
                        }}
                        disabled={!canBook}
                        className={`w-full h-16 rounded border-2 transition-all duration-200 ${
                          canBook 
                            ? `${getStatusColor(status)} hover:scale-105 cursor-pointer` 
                            : 'bg-gray-500/10 border-gray-500/20 cursor-not-allowed'
                        }`}
                      >
                        <div className={`text-xs font-medium ${getStatusTextColor(status)}`}>
                          {canBook ? 'Disponible' : 'Indisponible'}
                        </div>
                        {selectedEventType && canBook && (
                          <div className="text-xs text-muted mt-1">
                            {selectedEventType.name}
                          </div>
                        )}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
