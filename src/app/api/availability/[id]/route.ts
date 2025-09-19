import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Delete availability from Supabase
    const { error } = await supabase
      .from('availabilities')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to delete availability' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const updates = await request.json()

    // Validate minimum duration (2 hours) if times are being updated
    if (updates.start_time && updates.end_time) {
      const startTime = new Date(updates.start_time)
      const endTime = new Date(updates.end_time)
      const durationHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)
      
      if (durationHours < 2) {
        return NextResponse.json(
          { error: 'Minimum duration is 2 hours' },
          { status: 400 }
        )
      }
    }

    // Update availability in Supabase
    const { data, error } = await supabase
      .from('availabilities')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to update availability' },
        { status: 500 }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}







