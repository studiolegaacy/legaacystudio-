import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const supabase = supabaseServer()
    
    const { data: eventTypes, error } = await supabase
      .from('event_types')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching event types:', error)
      return NextResponse.json({ error: 'Failed to fetch event types' }, { status: 500 })
    }

    return NextResponse.json(eventTypes || [])

  } catch (error) {
    console.error('Error in event-types GET API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const supabase = supabaseServer()
    
    const { data: eventType, error } = await supabase
      .from('event_types')
      .insert([{
        name: body.name,
        description: body.description || '',
        duration_minutes: body.duration_minutes,
        buffer_before_minutes: body.buffer_before_minutes || 0,
        buffer_after_minutes: body.buffer_after_minutes || 15,
        price_cents: body.price_cents || 0,
        color_hex: body.color_hex || '#E22121',
        engineers_allowed: body.engineers_allowed || [],
        min_notice_hours: body.min_notice_hours || 12,
        max_booking_days: body.max_booking_days || 30,
        is_active: body.is_active !== false
      }])
      .select()
      .single()

    if (error) {
      console.error('Error creating event type:', error)
      return NextResponse.json({ error: 'Failed to create event type' }, { status: 500 })
    }

    return NextResponse.json(eventType)

  } catch (error) {
    console.error('Error in event-types POST API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
