import { NextRequest, NextResponse } from 'next/server'

// Mock data for demonstration
const mockBookings = [
  {
    id: '1',
    client_name: 'Marie Dubois',
    client_phone: '+33 6 12 34 56 78',
    client_email: 'marie@example.com',
    start_time: '2025-01-20T14:00:00Z',
    end_time: '2025-01-20T17:00:00Z',
    status: 'confirmed',
    notes: 'Session de mixage',
    engineers: { name: 'Ghost' },
    payments: [{ amount: 10500, status: 'succeeded' }]
  },
  {
    id: '2',
    client_name: 'Pierre Martin',
    client_phone: '+33 6 87 65 43 21',
    client_email: 'pierre@example.com',
    start_time: '2025-01-21T10:00:00Z',
    end_time: '2025-01-21T12:00:00Z',
    status: 'pending',
    notes: 'Enregistrement vocal',
    engineers: { name: 'Bony' },
    payments: [{ amount: 7000, status: 'pending' }]
  },
  {
    id: '3',
    client_name: 'Sophie Laurent',
    client_phone: '+33 6 98 76 54 32',
    client_email: 'sophie@example.com',
    start_time: '2025-01-22T16:00:00Z',
    end_time: '2025-01-22T20:00:00Z',
    status: 'confirmed',
    notes: 'Mastering final',
    engineers: { name: 'Hedeezy' },
    payments: [{ amount: 14000, status: 'succeeded' }]
  }
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockBookings)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const newBooking = {
      id: Date.now().toString(),
      ...body,
      created_at: new Date().toISOString()
    }
    
    return NextResponse.json(newBooking, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}