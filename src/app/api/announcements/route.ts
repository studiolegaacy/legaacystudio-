import { NextRequest, NextResponse } from 'next/server'

// Mock data for demonstration
let mockAnnouncements = [
  {
    id: '1',
    title: 'Nouveau matériel disponible',
    content: 'Nous avons ajouté de nouveaux micros Neumann U87 pour améliorer la qualité d\'enregistrement.',
    is_active: true,
    priority: 'normal',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z'
  },
  {
    id: '2',
    title: 'Maintenance programmée',
    content: 'Le studio sera fermé le 25 janvier pour maintenance des équipements.',
    is_active: true,
    priority: 'high',
    created_at: '2025-01-10T14:00:00Z',
    updated_at: '2025-01-10T14:00:00Z'
  }
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockAnnouncements)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const newAnnouncement = {
      id: Date.now().toString(),
      ...body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    mockAnnouncements.unshift(newAnnouncement)
    return NextResponse.json(newAnnouncement, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}