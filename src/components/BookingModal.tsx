'use client'

import { useState, useEffect } from 'react'
import { Engineer, Booking } from '@prisma/client'
import { DateSelectArg } from '@fullcalendar/core'
import { FriendlyInput } from './FriendlyInput'
import { FriendlyButton } from './FriendlyButton'
import { ColorBadge } from './ColorBadge'
import { Calendar, Clock, User, Phone, Mail, FileText, Trash2 } from 'lucide-react'
import { parseISO, format, addHours } from 'date-fns'

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  engineers: Engineer[]
  selectedRange?: DateSelectArg | null
  selectedEvent?: any
  onSave: (booking: Partial<Booking>) => Promise<void>
  onDelete?: () => Promise<void>
}

export function BookingModal({ 
  isOpen, 
  onClose, 
  engineers, 
  selectedRange, 
  selectedEvent, 
  onSave, 
  onDelete 
}: BookingModalProps) {
  const [formData, setFormData] = useState({
    title: 'Session',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    engineerId: engineers[0]?.id || '',
    dateStart: '',
    dateEnd: '',
    status: 'CONFIRMED' as const,
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedEvent) {
      // Edit existing booking
      setFormData({
        title: selectedEvent.title || 'Session',
        customerName: selectedEvent.extendedProps?.customerName || '',
        customerPhone: selectedEvent.extendedProps?.customerPhone || '',
        customerEmail: selectedEvent.extendedProps?.customerEmail || '',
        engineerId: selectedEvent.engineerId,
        dateStart: selectedEvent.start,
        dateEnd: selectedEvent.end,
        status: selectedEvent.status || 'CONFIRMED',
        notes: selectedEvent.extendedProps?.notes || ''
      })
    } else if (selectedRange) {
      // Create new booking
      const start = parseISO(selectedRange.startStr)
      const end = parseISO(selectedRange.endStr)
      
      setFormData({
        title: 'Session',
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        engineerId: engineers[0]?.id || '',
        dateStart: selectedRange.startStr,
        dateEnd: selectedRange.endStr,
        status: 'CONFIRMED',
        notes: ''
      })
    }
  }, [selectedEvent, selectedRange, engineers])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error('Error saving booking:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!onDelete) return
    
    setLoading(true)
    try {
      await onDelete()
      onClose()
    } catch (error) {
      console.error('Error deleting booking:', error)
    } finally {
      setLoading(false)
    }
  }

  const selectedEngineer = engineers.find(e => e.id === formData.engineerId)
  const startDate = formData.dateStart ? parseISO(formData.dateStart) : null
  const endDate = formData.dateEnd ? parseISO(formData.dateEnd) : null
  const duration = startDate && endDate ? (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60) : 0

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-divider rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-divider">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedEngineer && <ColorBadge hex={selectedEngineer.colorHex} />}
              <h3 className="text-lg font-semibold text-white">
                {selectedEvent ? 'Modifier la réservation' : 'Nouvelle réservation'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-muted hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Date & Time Info */}
          <div className="bg-surface/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted">
              <Calendar className="h-4 w-4" />
              <span>
                {startDate && format(startDate, 'dd MMMM yyyy', { locale: { code: 'fr' } })}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted">
              <Clock className="h-4 w-4" />
              <span>
                {startDate && format(startDate, 'HH:mm')} - {endDate && format(endDate, 'HH:mm')}
                {duration > 0 && ` (${duration}h)`}
              </span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FriendlyInput
              label="Titre"
              value={formData.title}
              onChange={(value) => setFormData({ ...formData, title: value })}
              placeholder="Titre de la session"
              icon={<FileText />}
            />

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-white">
                <User className="w-4 h-4 text-accent" />
                Ingénieur
              </label>
              <select
                value={formData.engineerId}
                onChange={(e) => setFormData({ ...formData, engineerId: e.target.value })}
                className="w-full px-4 py-3 bg-surface/50 border border-divider rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200"
                required
              >
                {engineers.filter(e => e.isActive).map(engineer => (
                  <option key={engineer.id} value={engineer.id}>
                    {engineer.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FriendlyInput
              label="Nom du client"
              value={formData.customerName}
              onChange={(value) => setFormData({ ...formData, customerName: value })}
              placeholder="Nom du client"
              icon={<User />}
            />

            <FriendlyInput
              label="Téléphone"
              value={formData.customerPhone}
              onChange={(value) => setFormData({ ...formData, customerPhone: value })}
              placeholder="+33 6 12 34 56 78"
              icon={<Phone />}
            />
          </div>

          <FriendlyInput
            label="Email"
            value={formData.customerEmail}
            onChange={(value) => setFormData({ ...formData, customerEmail: value })}
            placeholder="client@example.com"
            icon={<Mail />}
            type="email"
          />

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-white">
              <FileText className="w-4 h-4 text-accent" />
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notes additionnelles..."
              rows={3}
              className="w-full px-4 py-3 bg-surface/50 border border-divider rounded-lg text-white placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200 resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-white">
              Statut
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-4 py-3 bg-surface/50 border border-divider rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all duration-200"
            >
              <option value="CONFIRMED">Confirmée</option>
              <option value="PENDING">En attente</option>
              <option value="CANCELLED">Annulée</option>
              <option value="BLOCKED">Bloquée</option>
            </select>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-divider">
          <div className="flex justify-between">
            <div>
              {selectedEvent && onDelete && (
                <FriendlyButton
                  onClick={handleDelete}
                  variant="danger"
                  loading={loading}
                  icon={<Trash2 />}
                >
                  Supprimer
                </FriendlyButton>
              )}
            </div>
            <div className="flex gap-3">
              <FriendlyButton
                onClick={onClose}
                variant="ghost"
                disabled={loading}
              >
                Annuler
              </FriendlyButton>
              <FriendlyButton
                onClick={handleSubmit}
                loading={loading}
                disabled={loading}
              >
                {selectedEvent ? 'Mettre à jour' : 'Créer'}
              </FriendlyButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}






