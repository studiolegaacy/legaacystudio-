import { NextRequest, NextResponse } from 'next/server'

// Mock data for demonstration
const mockSettings = {
  id: 1,
  studio_name: 'LEEGACY STUDIO',
  address: '123 Studio Street, Paris, France',
  phone: '+33 1 23 45 67 89',
  email: 'contact@leegacystudio.com',
  website: 'https://leegacystudio.com',
  timezone: 'Europe/Paris',
  currency: 'EUR',
  opening_hours: {
    monday: '9:00-18:00',
    tuesday: '9:00-18:00',
    wednesday: '9:00-18:00',
    thursday: '9:00-18:00',
    friday: '9:00-18:00',
    saturday: '10:00-16:00',
    sunday: 'closed'
  },
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z'
}

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockSettings)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const updatedSettings = {
      ...mockSettings,
      ...body,
      updated_at: new Date().toISOString()
    }
    
    return NextResponse.json(updatedSettings)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}