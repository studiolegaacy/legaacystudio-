import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { engineer_id, week_start } = body

    const supabase = supabaseServer()
    
    // Get all templates for this engineer
    const { data: templates, error: templatesError } = await supabase
      .from('availability_templates')
      .select('*')
      .eq('engineer_id', engineer_id)
      .eq('is_recurring', true)

    if (templatesError) {
      console.error('Error fetching templates:', templatesError)
      return NextResponse.json({ error: templatesError.message }, { status: 500 })
    }

    if (!templates || templates.length === 0) {
      return NextResponse.json({ error: 'No recurring templates found' }, { status: 400 })
    }

    const weekStart = new Date(week_start)
    const availabilities = []

    // Generate availabilities for each day of the week
    for (let day = 0; day < 7; day++) {
      const currentDay = new Date(weekStart)
      currentDay.setDate(weekStart.getDate() + day)
      
      // Find templates for this day of the week
      const dayTemplates = templates.filter(t => t.day_of_week === currentDay.getDay())
      
      for (const template of dayTemplates) {
        const [startHour, startMinute] = template.start_time.split(':').map(Number)
        const [endHour, endMinute] = template.end_time.split(':').map(Number)
        
        const startTime = new Date(currentDay)
        startTime.setHours(startHour, startMinute, 0, 0)
        
        const endTime = new Date(currentDay)
        endTime.setHours(endHour, endMinute, 0, 0)
        
        availabilities.push({
          engineer_id,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString()
        })
      }
    }

    // Insert all availabilities
    const { data, error } = await supabase
      .from('engineer_availabilities')
      .insert(availabilities)
      .select()

    if (error) {
      console.error('Error creating availabilities:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      count: data.length,
      availabilities: data 
    })
  } catch (error) {
    console.error('Unexpected error in POST /api/availability/generate-weekly:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
