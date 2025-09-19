'use client'

import { useState } from 'react'
import { Edit, Clock, Euro, User, Phone } from 'lucide-react'
import { Drawer } from '@/components/Drawer'
import { BookingForm } from './booking-form'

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

interface BookingsTableClientProps {
  bookings: Booking[]
  onEdit: (bookingId: string) => void
  onUpdate: (bookingId: string, updates: any) => Promise<boolean>
}

export function BookingsTableClient({ bookings, onEdit, onUpdate }: BookingsTableClientProps) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const handleEditClick = (booking: Booking) => {
    setSelectedBooking(booking)
    setIsDrawerOpen(true)
    onEdit(booking.id)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedBooking(null)
  }

  const handleSaveBooking = async (updates: any) => {
    if (!selectedBooking) return false

    const success = await onUpdate(selectedBooking.id, updates)
    if (success) {
      handleCloseDrawer()
    }
    return success
  }

  if (bookings.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-text-secondary">Aucune réservation trouvée</p>
      </div>
    )
  }

  return (
    <>
      <div className="card">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Ingénieur</th>
                <th>Date & Heure</th>
                <th>Durée</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-accent/10 rounded-ios flex items-center justify-center">
                        <User className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-text-primary">{booking.client_name}</div>
                        {booking.client_phone && (
                          <div className="text-text-secondary text-xs flex items-center mt-1">
                            <Phone className="h-3 w-3 mr-1" />
                            {booking.client_phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-text-primary">{booking.engineers?.name || 'Non assigné'}</span>
                  </td>
                  <td>
                    <div>
                      <div className="text-text-primary">
                        {new Date(booking.start_time).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-text-secondary text-xs flex items-center mt-1">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(booking.start_time).toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })} - {new Date(booking.end_time).toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-text-primary font-medium">
                      {Math.round((new Date(booking.end_time).getTime() - new Date(booking.start_time).getTime()) / (1000 * 60 * 60) * 10) / 10}h
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center space-x-1">
                      <Euro className="h-4 w-4 text-text-secondary" />
                      <span className="font-semibold text-text-primary">
                        {booking.payments?.[0]?.amount ? (booking.payments[0].amount / 100).toFixed(2) : '0.00'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${booking.status}`}>
                      {booking.status === 'confirmed' && 'Confirmée'}
                      {booking.status === 'pending' && 'En attente'}
                      {booking.status === 'cancelled' && 'Annulée'}
                      {booking.status === 'completed' && 'Terminée'}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleEditClick(booking)}
                      className="btn-ghost p-2 hover:bg-accent/10 hover:text-accent rounded-ios transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title="Modifier la réservation"
        size="lg"
      >
        {selectedBooking && (
          <BookingForm
            booking={selectedBooking}
            onSave={handleSaveBooking}
            onCancel={handleCloseDrawer}
          />
        )}
      </Drawer>
    </>
  )
}







