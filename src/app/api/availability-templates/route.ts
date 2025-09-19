import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const engineerId = searchParams.get('engineer_id')

    const supabase = supabaseServer()
    
    let query = supabase
      .from('availability_templates')
      .select(`
        *,
        engineers (
          id,
          name,
          is_active
        )
      `)
      .order('day_of_week', { ascending: true })

    if (engineerId) {
      query = query.eq('engineer_id', engineerId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching availability templates:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Unexpected error in GET /api/availability-templates:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { engineer_id, day_of_week, start_time, end_time, is_recurring } = body

    const supabase = supabaseServer()
    
    const { data, error } = await supabase
      .from('availability_templates')
      .insert([{ engineer_id, day_of_week, start_time, end_time, is_recurring }])
      .select()

    if (error) {
      console.error('Error creating availability template:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    console.error('Unexpected error in POST /api/availability-templates:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
