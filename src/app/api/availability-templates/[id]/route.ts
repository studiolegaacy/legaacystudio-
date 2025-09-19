import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { day_of_week, start_time, end_time, is_recurring } = body

    const supabase = supabaseServer()
    
    const { data, error } = await supabase
      .from('availability_templates')
      .update({ day_of_week, start_time, end_time, is_recurring })
      .eq('id', params.id)
      .select()

    if (error) {
      console.error('Error updating availability template:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data[0])
  } catch (error) {
    console.error('Unexpected error in PUT /api/availability-templates/[id]:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = supabaseServer()
    
    const { error } = await supabase
      .from('availability_templates')
      .delete()
      .eq('id', params.id)

    if (error) {
      console.error('Error deleting availability template:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unexpected error in DELETE /api/availability-templates/[id]:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
