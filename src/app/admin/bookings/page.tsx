'use client'

import { useState, useEffect } from 'react'
import { Tabs } from '@/components/Tabs'
import { BookingsTableClient } from './table-client'
import { PageHeader } from '@/components/PageHeader'
import { Drawer } from '@/components/Drawer'
import { BookingForm } from './booking-form'
import { Button } from '@/components/Button'
import { Plus } from 'lucide-react'

interface Booking {
  id: string
  client_name: string
  client_phone?: string
  client_email?: string
  start_time: string
  end_time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  engineers?: { name: string }
  payments?: { amount: number; status: string }[]
}

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/bookings')
      if (response.ok) {
        const data = await response.json()
        setBookings(data)
      }
    } catch (error) {
      console.error('Error fetching bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredBookings = bookings.filter(booking => {
    switch (activeTab) {
      case 'pending':
        return booking.status === 'pending'
      case 'confirmed':
        return booking.status === 'confirmed'
      case 'completed':
        return booking.status === 'completed'
      case 'cancelled':
        return booking.status === 'cancelled'
      default:
        return true
    }
  })

  const handleEditBooking = (bookingId: string) => {
    // This will be handled by the table client component
    console.log('Edit booking:', bookingId)
  }

  const handleUpdateBooking = async (bookingId: string, updates: any) => {
    try {
      // Update booking via API
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        // Update local state
        setBookings(prev => prev.map(booking => 
          booking.id === bookingId ? { ...booking, ...updates } : booking
        ))
        return true
      }
      return false
    } catch (error) {
      console.error('Error updating booking:', error)
      return false
    }
  }

  const handleCreateBooking = async (bookingData: any) => {
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })

      if (response.ok) {
        const newBooking = await response.json()
        setBookings(prev => [newBooking, ...prev])
        setIsCreateDrawerOpen(false)
        return true
      }
      return false
    } catch (error) {
      console.error('Error creating booking:', error)
      return false
    }
  }

  const tabs = [
    {
      id: 'all',
      label: 'Toutes',
      content: (
        <BookingsTableClient 
          bookings={filteredBookings}
          onEdit={handleEditBooking}
          onUpdate={handleUpdateBooking}
        />
      )
    },
    {
      id: 'pending',
      label: 'En attente',
      content: (
        <BookingsTableClient 
          bookings={filteredBookings}
          onEdit={handleEditBooking}
          onUpdate={handleUpdateBooking}
        />
      )
    },
    {
      id: 'confirmed',
      label: 'Confirmées',
      content: (
        <BookingsTableClient 
          bookings={filteredBookings}
          onEdit={handleEditBooking}
          onUpdate={handleUpdateBooking}
        />
      )
    },
    {
      id: 'completed',
      label: 'Terminées',
      content: (
        <BookingsTableClient 
          bookings={filteredBookings}
          onEdit={handleEditBooking}
          onUpdate={handleUpdateBooking}
        />
      )
    },
    {
      id: 'cancelled',
      label: 'Annulées',
      content: (
        <BookingsTableClient 
          bookings={filteredBookings}
          onEdit={handleEditBooking}
          onUpdate={handleUpdateBooking}
        />
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Gestion des Réservations" 
          subtitle="Gérez toutes les réservations du studio"
        />
        <Button
          onClick={() => setIsCreateDrawerOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nouvelle réservation
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted">Chargement...</div>
        </div>
      ) : (
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      )}

      {/* Create Booking Drawer */}
      <Drawer
        isOpen={isCreateDrawerOpen}
        onClose={() => setIsCreateDrawerOpen(false)}
        title="Nouvelle réservation"
        size="lg"
      >
        <BookingForm
          onSave={handleCreateBooking}
          onCancel={() => setIsCreateDrawerOpen(false)}
        />
      </Drawer>
    </div>
  )
}






