import { NextRequest, NextResponse } from 'next/server'

// Mock data for demonstration
const mockEngineers = [
  {
    id: '1',
    name: 'Ghost',
    email: 'ghost@leegacystudio.com',
    phone: '+33 6 12 34 56 78',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Bony',
    email: 'bony@leegacystudio.com',
    phone: '+33 6 23 45 67 89',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Hedeezy',
    email: 'hedeezy@leegacystudio.com',
    phone: '+33 6 34 56 78 90',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z'
  }
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockEngineers)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}