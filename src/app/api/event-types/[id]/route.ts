import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = supabaseServer()
    
    const { data: eventType, error } = await supabase
      .from('event_types')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error) {
      console.error('Error fetching event type:', error)
      return NextResponse.json({ error: 'Event type not found' }, { status: 404 })
    }

    return NextResponse.json(eventType)

  } catch (error) {
    console.error('Error in event-types/[id] GET API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const supabase = supabaseServer()
    
    const { data: eventType, error } = await supabase
      .from('event_types')
      .update({
        name: body.name,
        description: body.description,
        duration_minutes: body.duration_minutes,
        buffer_before_minutes: body.buffer_before_minutes,
        buffer_after_minutes: body.buffer_after_minutes,
        price_cents: body.price_cents,
        color_hex: body.color_hex,
        engineers_allowed: body.engineers_allowed,
        min_notice_hours: body.min_notice_hours,
        max_booking_days: body.max_booking_days,
        is_active: body.is_active,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating event type:', error)
      return NextResponse.json({ error: 'Failed to update event type' }, { status: 500 })
    }

    return NextResponse.json(eventType)

  } catch (error) {
    console.error('Error in event-types/[id] PUT API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = supabaseServer()
    
    const { error } = await supabase
      .from('event_types')
      .update({ is_active: false })
      .eq('id', params.id)

    if (error) {
      console.error('Error deleting event type:', error)
      return NextResponse.json({ error: 'Failed to delete event type' }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error in event-types/[id] DELETE API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
