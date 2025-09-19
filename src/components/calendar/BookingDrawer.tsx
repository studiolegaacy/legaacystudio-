'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, Clock, User, Phone, Mail, Euro, FileText } from 'lucide-react'
import { Button } from '@/components/Button'

interface Engineer {
  id: string
  name: string
  color_hex?: string
}

interface EventType {
  id: string
  name: string
  duration_minutes: number
  buffer_before_minutes: number
  buffer_after_minutes: number
  price_cents: number
  engineers_allowed: string[]
  min_notice_hours: number
  max_booking_days: number
}

interface BookingDrawerProps {
  isOpen: boolean
  onClose: () => void
  onSave: (bookingData: any) => Promise<boolean>
  selectedSlot?: {
    start: Date
    end: Date
    engineerId: string
  } | null
  selectedEventType: EventType | null
  engineers: Engineer[]
  eventTypes: EventType[]
}

export function BookingDrawer({
  isOpen,
  onClose,
  onSave,
  selectedSlot,
  selectedEventType,
  engineers,
  eventTypes
}: BookingDrawerProps) {
  const [formData, setFormData] = useState({
    client_name: '',
    client_email: '',
    client_phone: '',
    engineer_id: selectedSlot?.engineerId || '',
    event_type_id: selectedEventType?.id || '',
    start_time: selectedSlot?.start.toISOString().slice(0, 16) || '',
    end_time: selectedSlot?.end.toISOString().slice(0, 16) || '',
    status: 'pending' as 'pending' | 'confirmed' | 'completed' | 'cancelled',
    notes: '',
    total_cents: selectedEventType?.price_cents || 0
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (selectedSlot && selectedEventType) {
      const endTime = new Date(selectedSlot.start.getTime() + selectedEventType.duration_minutes * 60000)
      setFormData(prev => ({
        ...prev,
        engineer_id: selectedSlot.engineerId,
        event_type_id: selectedEventType.id,
        start_time: selectedSlot.start.toISOString().slice(0, 16),
        end_time: endTime.toISOString().slice(0, 16),
        total_cents: selectedEventType.price_cents
      }))
    }
  }, [selectedSlot, selectedEventType])

  const handleEventTypeChange = (eventTypeId: string) => {
    const eventType = eventTypes.find(et => et.id === eventTypeId)
    if (eventType) {
      const startTime = new Date(formData.start_time)
      const endTime = new Date(startTime.getTime() + eventType.duration_minutes * 60000)
      
      setFormData(prev => ({
        ...prev,
        event_type_id: eventTypeId,
        end_time: endTime.toISOString().slice(0, 16),
        total_cents: eventType.price_cents
      }))
    }
  }

  const handleEngineerChange = (engineerId: string) => {
    setFormData(prev => ({
      ...prev,
      engineer_id: engineerId
    }))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Le nom du client est requis'
    }
    
    if (!formData.engineer_id) {
      newErrors.engineer_id = 'Un ingénieur doit être sélectionné'
    }
    
    if (!formData.event_type_id) {
      newErrors.event_type_id = 'Un type d\'événement doit être sélectionné'
    }
    
    if (!formData.start_time) {
      newErrors.start_time = 'L\'heure de début est requise'
    }
    
    if (!formData.end_time) {
      newErrors.end_time = 'L\'heure de fin est requise'
    }
    
    const start = new Date(formData.start_time)
    const end = new Date(formData.end_time)
    
    if (start >= end) {
      newErrors.end_time = 'L\'heure de fin doit être après l\'heure de début'
    }
    
    // Check minimum notice
    const selectedEventType = eventTypes.find(et => et.id === formData.event_type_id)
    if (selectedEventType) {
      const now = new Date()
      const minNotice = selectedEventType.min_notice_hours * 60 * 60 * 1000
      if (start.getTime() - now.getTime() < minNotice) {
        newErrors.start_time = `Notice minimale requise: ${selectedEventType.min_notice_hours}h`
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    try {
      const success = await onSave(formData)
      if (success) {
        onClose()
      }
    } catch (error) {
      console.error('Error saving booking:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (cents: number) => {
    if (cents === 0) return 'Gratuit'
    return `${(cents / 100).toFixed(2)}€`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-[--surface] border-l border-[--divider] shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-[--divider]">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-accent" />
              {selectedSlot ? 'Nouvelle réservation' : 'Modifier réservation'}
            </h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-6">
            {/* Client Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <User className="h-4 w-4 text-accent" />
                Informations client
              </h3>
              
              <div>
                <label className="block text-sm text-muted mb-2">Nom complet *</label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, client_name: e.target.value }))}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white placeholder-muted focus:border-accent focus:outline-none"
                  placeholder="Nom du client"
                />
                {errors.client_name && (
                  <p className="text-xs text-red-400 mt-1">{errors.client_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">Email</label>
                <input
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, client_email: e.target.value }))}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white placeholder-muted focus:border-accent focus:outline-none"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">Téléphone</label>
                <input
                  type="tel"
                  value={formData.client_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, client_phone: e.target.value }))}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white placeholder-muted focus:border-accent focus:outline-none"
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
            </div>

            {/* Event Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                Détails de la réservation
              </h3>

              <div>
                <label className="block text-sm text-muted mb-2">Type d'événement *</label>
                <select
                  value={formData.event_type_id}
                  onChange={(e) => handleEventTypeChange(e.target.value)}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white focus:border-accent focus:outline-none"
                >
                  <option value="">Sélectionner un type</option>
                  {eventTypes.map((eventType) => (
                    <option key={eventType.id} value={eventType.id}>
                      {eventType.name} ({eventType.duration_minutes}min - {formatPrice(eventType.price_cents)})
                    </option>
                  ))}
                </select>
                {errors.event_type_id && (
                  <p className="text-xs text-red-400 mt-1">{errors.event_type_id}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">Ingénieur *</label>
                <select
                  value={formData.engineer_id}
                  onChange={(e) => handleEngineerChange(e.target.value)}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white focus:border-accent focus:outline-none"
                >
                  <option value="">Sélectionner un ingénieur</option>
                  {engineers.map((engineer) => (
                    <option key={engineer.id} value={engineer.id}>
                      {engineer.name}
                    </option>
                  ))}
                </select>
                {errors.engineer_id && (
                  <p className="text-xs text-red-400 mt-1">{errors.engineer_id}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted mb-2">Début *</label>
                  <input
                    type="datetime-local"
                    value={formData.start_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                    className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white focus:border-accent focus:outline-none"
                  />
                  {errors.start_time && (
                    <p className="text-xs text-red-400 mt-1">{errors.start_time}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-muted mb-2">Fin *</label>
                  <input
                    type="datetime-local"
                    value={formData.end_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                    className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white focus:border-accent focus:outline-none"
                  />
                  {errors.end_time && (
                    <p className="text-xs text-red-400 mt-1">{errors.end_time}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">Statut</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white focus:border-accent focus:outline-none"
                >
                  <option value="pending">En attente</option>
                  <option value="confirmed">Confirmé</option>
                  <option value="completed">Terminé</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 bg-[--bg] border border-[--divider] rounded-lg text-white placeholder-muted focus:border-accent focus:outline-none"
                  rows={3}
                  placeholder="Notes additionnelles..."
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <Euro className="h-4 w-4 text-accent" />
                Tarification
              </h3>

              <div className="p-4 bg-[--bg] rounded-lg border border-[--divider]">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted">Total</span>
                  <span className="text-lg font-semibold text-white">
                    {formatPrice(formData.total_cents)}
                  </span>
                </div>
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className="p-6 border-t border-[--divider] flex gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
