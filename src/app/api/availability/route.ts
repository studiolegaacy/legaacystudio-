import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const engineerId = searchParams.get('engineer_id')

    const supabase = supabaseServer()
    
    let query = supabase
      .from('engineer_availabilities')
      .select(`
        *,
        engineers (
          id,
          name,
          is_active
        )
      `)
      .order('start_time', { ascending: true })

    if (engineerId) {
      query = query.eq('engineer_id', engineerId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching availabilities:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Unexpected error in GET /api/availability:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { engineer_id, start_time, end_time } = body

    // Validate minimum 2 hours
    const start = new Date(start_time)
    const end = new Date(end_time)
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    
    if (duration < 2) {
      return NextResponse.json({ error: 'La durée minimum est de 2 heures' }, { status: 400 })
    }

    const supabase = supabaseServer()
    
    const { data, error } = await supabase
      .from('engineer_availabilities')
      .insert([{ engineer_id, start_time, end_time }])
      .select()

    if (error) {
      console.error('Error creating availability:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    console.error('Unexpected error in POST /api/availability:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const supabase = supabaseServer()
    
    const { error } = await supabase
      .from('engineer_availabilities')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting availability:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unexpected error in DELETE /api/availability:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}