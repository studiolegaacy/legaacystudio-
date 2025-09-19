'use client'

import { useState, useEffect } from 'react'
import { Clock, User } from 'lucide-react'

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

interface WeekGridProps {
  date: Date
  engineers: Engineer[]
  selectedEventType: EventType | null
  onSlotClick: (start: Date, end: Date, engineerId: string) => void
  timezone: string
  showOnlyAvailable: boolean
}

export function WeekGrid({
  date,
  engineers,
  selectedEventType,
  onSlotClick,
  timezone,
  showOnlyAvailable
}: WeekGridProps) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [availability, setAvailability] = useState<Record<string, Record<string, any[]>>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWeekData()
  }, [date, engineers, timezone])

  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay() + 1) // Monday
    
    const dates = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      dates.push(day)
    }
    return dates
  }

  const fetchWeekData = async () => {
    try {
      setLoading(true)
      const weekDates = getWeekDates(date)
      const dateStrs = weekDates.map(d => d.toISOString().split('T')[0])
      
      // Fetch data for each day of the week
      const promises = dateStrs.map(dateStr => 
        fetch(`/api/calendar/day?date=${dateStr}&engineers=${engineers.map(e => e.id).join(',')}`)
      )
      
      const responses = await Promise.all(promises)
      const weekData = await Promise.all(responses.map(r => r.json()))
      
      // Combine all bookings
      const allBookings = weekData.flatMap(data => data.bookings || [])
      setBookings(allBookings)
      
      // Combine availability by day
      const weekAvailability: Record<string, Record<string, any[]>> = {}
      weekDates.forEach((day, index) => {
        const dateStr = day.toISOString().split('T')[0]
        weekAvailability[dateStr] = weekData[index]?.availability || {}
      })
      setAvailability(weekAvailability)
    } catch (error) {
      console.error('Error fetching week data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTimeSlots = () => {
    const slots = []
    for (let hour = 8; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += 60) { // Hourly slots for week view
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        slots.push(time)
      }
    }
    return slots
  }

  const timeSlots = generateTimeSlots()
  const weekDates = getWeekDates(date)

  const getSlotStatus = (engineerId: string, date: Date, time: string) => {
    const dateStr = date.toISOString().split('T')[0]
    const dayAvailability = availability[dateStr] || {}
    const engineerAvailability = dayAvailability[engineerId] || []
    const slot = engineerAvailability.find(s => s.time === time)
    
    if (!slot) return 'unavailable'
    if (!slot.available) return 'unavailable'
    
    // Check if there's a booking at this time
    const slotDateTime = new Date(`${dateStr}T${time}:00`)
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

  const getBookingAtSlot = (engineerId: string, date: Date, time: string) => {
    const dateStr = date.toISOString().split('T')[0]
    const slotDateTime = new Date(`${dateStr}T${time}:00`)
    return bookings.find(booking => {
      const start = new Date(booking.start_time)
      const end = new Date(booking.end_time)
      return booking.engineer_id === engineerId && 
             slotDateTime >= start && 
             slotDateTime < end
    })
  }

  const canBookSlot = (engineerId: string, date: Date, time: string) => {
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
        {/* Header with days and engineers */}
        <div className="sticky top-0 bg-[--surface] border-b border-[--divider] z-10">
          <div className="flex">
            <div className="w-24 p-3 border-r border-[--divider]">
              <span className="text-sm text-muted">Heure</span>
            </div>
            {weekDates.map((day) => (
              <div key={day.toISOString()} className="flex-1 border-r border-[--divider] last:border-r-0">
                <div className="p-3 border-b border-[--divider]">
                  <div className="text-sm font-medium text-white">
                    {day.toLocaleDateString('fr-FR', { weekday: 'short' })}
                  </div>
                  <div className="text-xs text-muted">
                    {day.getDate()}/{day.getMonth() + 1}
                  </div>
                </div>
                <div className="grid grid-cols-1 divide-y divide-[--divider]">
                  {engineers.map((engineer) => (
                    <div key={engineer.id} className="p-2">
                      <div className="flex items-center gap-1">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: engineer.color_hex || '#E22121' }}
                        />
                        <span className="text-xs text-white truncate">{engineer.name}</span>
                      </div>
                    </div>
                  ))}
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
              
              {/* Day columns */}
              {weekDates.map((day) => (
                <div key={day.toISOString()} className="flex-1 border-r border-[--divider] last:border-r-0">
                  <div className="grid grid-cols-1 divide-y divide-[--divider]">
                    {engineers.map((engineer) => {
                      const status = getSlotStatus(engineer.id, day, time)
                      const booking = getBookingAtSlot(engineer.id, day, time)
                      const canBook = canBookSlot(engineer.id, day, time)
                      
                      if (showOnlyAvailable && status !== 'available') {
                        return (
                          <div key={engineer.id} className="p-1">
                            {/* Empty slot */}
                          </div>
                        )
                      }
                      
                      return (
                        <div key={engineer.id} className="p-1">
                          {booking ? (
                            /* Booked slot */
                            <div className="p-1 rounded bg-red-500/20 border border-red-500/30">
                              <div className="text-xs text-red-400 font-medium truncate">
                                {booking.client_name}
                              </div>
                              <div className="text-xs text-red-300 capitalize">
                                {booking.status}
                              </div>
                            </div>
                          ) : (
                            /* Available/Unavailable slot */
                            <button
                              onClick={() => {
                                if (canBook && selectedEventType) {
                                  const start = new Date(`${day.toISOString().split('T')[0]}T${time}:00`)
                                  const end = new Date(start.getTime() + selectedEventType.duration_minutes * 60000)
                                  onSlotClick(start, end, engineer.id)
                                }
                              }}
                              disabled={!canBook}
                              className={`w-full h-12 rounded border transition-all duration-200 ${
                                canBook 
                                  ? `${getStatusColor(status)} hover:scale-105 cursor-pointer` 
                                  : 'bg-gray-500/10 border-gray-500/20 cursor-not-allowed'
                              }`}
                            >
                              <div className={`text-xs font-medium ${getStatusTextColor(status)}`}>
                                {canBook ? '✓' : '✗'}
                              </div>
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
