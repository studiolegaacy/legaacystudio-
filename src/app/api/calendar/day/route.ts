import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const engineers = searchParams.get('engineers')?.split(',') || []
    
    if (!date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 })
    }

    const supabase = supabaseServer()
    
    // Parse the date
    const targetDate = new Date(date)
    const startOfDay = new Date(targetDate)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(targetDate)
    endOfDay.setHours(23, 59, 59, 999)

    // Fetch bookings for the day
    let bookingsQuery = supabase
      .from('bookings')
      .select(`
        id,
        client_name,
        client_email,
        client_phone,
        engineer_id,
        start_time,
        end_time,
        status,
        notes,
        engineers:engineer_id (
          name,
          color_hex
        )
      `)
      .gte('start_time', startOfDay.toISOString())
      .lte('start_time', endOfDay.toISOString())
      .in('status', ['pending', 'confirmed', 'completed', 'awaiting_payment'])

    if (engineers.length > 0) {
      bookingsQuery = bookingsQuery.in('engineer_id', engineers)
    }

    const { data: bookings, error: bookingsError } = await bookingsQuery

    if (bookingsError) {
      console.error('Error fetching bookings:', bookingsError)
      return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
    }

    // Fetch availability for each engineer
    const availability: Record<string, any[]> = {}
    
    for (const engineerId of engineers) {
      try {
        const { data: availabilityData, error: availabilityError } = await supabase
          .rpc('api_day_availability', {
            p_day: date,
            p_tz: 'Europe/Paris'
          })

        if (availabilityError) {
          console.error('Error fetching availability for engineer', engineerId, ':', availabilityError)
          availability[engineerId] = []
        } else {
          availability[engineerId] = availabilityData || []
        }
      } catch (error) {
        console.error('Error calling api_day_availability:', error)
        availability[engineerId] = []
      }
    }

    // Fetch engineer availabilities (time off, holidays, etc.)
    const { data: engineerAvailabilities, error: availabilitiesError } = await supabase
      .from('engineer_availabilities')
      .select('*')
      .gte('start_time', startOfDay.toISOString())
      .lte('end_time', endOfDay.toISOString())

    if (availabilitiesError) {
      console.error('Error fetching engineer availabilities:', availabilitiesError)
    }

    return NextResponse.json({
      bookings: bookings || [],
      availability,
      engineerAvailabilities: engineerAvailabilities || [],
      date
    })

  } catch (error) {
    console.error('Error in calendar/day API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
