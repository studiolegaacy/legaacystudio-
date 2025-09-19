import { prisma } from './prisma'
import { addMinutes, format, isWithinInterval, parseISO } from 'date-fns'

export interface TimeSlot {
  start: string // ISO string
  end: string   // ISO string
  available: boolean
}

export interface DailySlots {
  date: string // YYYY-MM-DD
  slots: TimeSlot[]
}

/**
 * Compute available time slots for an engineer on a specific date
 * Takes into account:
 * - Weekly availability templates
 * - Time-off periods
 * - Existing bookings
 */
export async function computeDailySlots(
  engineerId: string, 
  date: string // YYYY-MM-DD format
): Promise<TimeSlot[]> {
  const targetDate = parseISO(date)
  const weekday = targetDate.getDay() // 0=Sunday, 1=Monday, etc.
  
  // Get engineer's weekly availability template for this weekday
  const template = await prisma.availabilityTemplate.findFirst({
    where: {
      engineerId,
      weekday
    }
  })

  if (!template) {
    return [] // No availability template for this day
  }

  // Parse template times
  const [templateStartHour, templateStartMin] = template.startTime.split(':').map(Number)
  const [templateEndHour, templateEndMin] = template.endTime.split(':').map(Number)
  
  const templateStart = addMinutes(targetDate, templateStartHour * 60 + templateStartMin)
  const templateEnd = addMinutes(targetDate, templateEndHour * 60 + templateEndMin)

  // Generate 30-minute slots within template window
  const slots: TimeSlot[] = []
  let currentSlot = templateStart
  
  while (currentSlot < templateEnd) {
    const slotEnd = addMinutes(currentSlot, 30)
    
    if (slotEnd <= templateEnd) {
      slots.push({
        start: currentSlot.toISOString(),
        end: slotEnd.toISOString(),
        available: true
      })
    }
    
    currentSlot = slotEnd
  }

  // Check for time-off periods and mark slots as unavailable
  const timeOffs = await prisma.timeOff.findMany({
    where: {
      engineerId,
      start: { lte: addMinutes(targetDate, 24 * 60) }, // End of day
      end: { gte: targetDate } // Start of day
    }
  })

  // Mark slots as unavailable if they overlap with time-off
  slots.forEach(slot => {
    const slotStart = parseISO(slot.start)
    const slotEnd = parseISO(slot.end)
    
    const hasTimeOff = timeOffs.some(timeOff => 
      isWithinInterval(slotStart, { start: timeOff.start, end: timeOff.end }) ||
      isWithinInterval(slotEnd, { start: timeOff.start, end: timeOff.end }) ||
      (slotStart <= timeOff.start && slotEnd >= timeOff.end)
    )
    
    if (hasTimeOff) {
      slot.available = false
    }
  })

  // Check for existing bookings and mark slots as unavailable
  const bookings = await prisma.booking.findMany({
    where: {
      engineerId,
      status: { in: ['CONFIRMED', 'PENDING'] },
      dateStart: { lt: addMinutes(targetDate, 24 * 60) },
      dateEnd: { gt: targetDate }
    }
  })

  // Mark slots as unavailable if they overlap with bookings
  slots.forEach(slot => {
    const slotStart = parseISO(slot.start)
    const slotEnd = parseISO(slot.end)
    
    const hasBooking = bookings.some(booking => 
      isWithinInterval(slotStart, { start: booking.dateStart, end: booking.dateEnd }) ||
      isWithinInterval(slotEnd, { start: booking.dateStart, end: booking.dateEnd }) ||
      (slotStart <= booking.dateStart && slotEnd >= booking.dateEnd)
    )
    
    if (hasBooking) {
      slot.available = false
    }
  })

  return slots
}

/**
 * Get calendar events for a date range
 * Returns both bookings and time-off periods
 */
export async function getCalendarEvents(
  start: string,
  end: string,
  engineerId?: string
) {
  const whereClause: any = {
    dateStart: { gte: parseISO(start) },
    dateEnd: { lte: parseISO(end) }
  }

  if (engineerId) {
    whereClause.engineerId = engineerId
  }

  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      engineer: {
        select: {
          id: true,
          displayName: true,
          colorHex: true
        }
      }
    }
  })

  const timeOffWhereClause: any = {
    start: { gte: parseISO(start) },
    end: { lte: parseISO(end) }
  }

  if (engineerId) {
    timeOffWhereClause.engineerId = engineerId
  }

  const timeOffs = await prisma.timeOff.findMany({
    where: timeOffWhereClause,
    include: {
      engineer: {
        select: {
          id: true,
          displayName: true,
          colorHex: true
        }
      }
    }
  })

  // Format for FullCalendar
  const events = [
    ...bookings.map(booking => ({
      id: booking.id,
      title: booking.title,
      start: booking.dateStart.toISOString(),
      end: booking.dateEnd.toISOString(),
      engineerId: booking.engineerId,
      engineer: booking.engineer,
      type: 'booking' as const,
      status: booking.status,
      backgroundColor: booking.engineer.colorHex,
      borderColor: booking.engineer.colorHex,
      extendedProps: {
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail,
        notes: booking.notes
      }
    })),
    ...timeOffs.map(timeOff => ({
      id: `timeoff-${timeOff.id}`,
      title: `Congés - ${timeOff.engineer.displayName}`,
      start: timeOff.start.toISOString(),
      end: timeOff.end.toISOString(),
      engineerId: timeOff.engineerId,
      engineer: timeOff.engineer,
      type: 'timeoff' as const,
      backgroundColor: '#6B7280',
      borderColor: '#6B7280',
      display: 'background' as const,
      extendedProps: {
        reason: timeOff.reason
      }
    }))
  ]

  return events
}






