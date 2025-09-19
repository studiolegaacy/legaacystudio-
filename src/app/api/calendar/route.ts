import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCalendarEvents } from '@/lib/availability'
import { hasRole, Role } from '@prisma/client'

// GET /api/calendar?start=ISO&end=ISO&engineerId=optional
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !hasRole(session.user.role, [Role.ADMIN, Role.STAFF])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const start = searchParams.get('start')
    const end = searchParams.get('end')
    const engineerId = searchParams.get('engineerId')

    if (!start || !end) {
      return NextResponse.json({ error: 'Start and end dates are required' }, { status: 400 })
    }

    const events = await getCalendarEvents(
      start,
      end,
      engineerId || undefined
    )

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Error fetching calendar events:', error)
    return NextResponse.json({ error: 'Failed to fetch calendar events' }, { status: 500 })
  }
}






