'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import { Textarea } from '@/components/Textarea'
import { Card } from '@/components/Card'

interface Engineer {
  id: string
  name: string
  is_active: boolean
}

interface BookingFormProps {
  booking?: any
  onSave: (data: any) => Promise<boolean>
  onCancel: () => void
}

export function BookingForm({ booking, onSave, onCancel }: BookingFormProps) {
  const [formData, setFormData] = useState({
    client_name: booking?.client_name || '',
    client_email: booking?.client_email || '',
    client_phone: booking?.client_phone || '',
    engineer_id: booking?.engineer_id || '',
    start_time: booking?.start_time ? new Date(booking.start_time).toISOString().slice(0, 16) : '',
    end_time: booking?.end_time ? new Date(booking.end_time).toISOString().slice(0, 16) : '',
    status: booking?.status || 'pending',
    notes: booking?.notes || ''
  })
  
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchEngineers()
  }, [])

  const fetchEngineers = async () => {
    try {
      const response = await fetch('/api/engineers')
      if (response.ok) {
        const data = await response.json()
        setEngineers(data.filter((e: Engineer) => e.is_active))
      }
    } catch (error) {
      console.error('Error fetching engineers:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const success = await onSave(formData)
      if (success) {
        // Reset form if creating new booking
        if (!booking) {
          setFormData({
            client_name: '',
            client_email: '',
            client_phone: '',
            engineer_id: '',
            start_time: '',
            end_time: '',
            status: 'pending',
            notes: ''
          })
        }
      }
    } catch (error) {
      console.error('Error saving booking:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const isFormValid = formData.client_name && formData.engineer_id && formData.start_time && formData.end_time

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Nom du client *</label>
          <Input
            value={formData.client_name}
            onChange={(e) => handleInputChange('client_name', e.target.value)}
            placeholder="Nom complet du client"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email du client</label>
          <Input
            type="email"
            value={formData.client_email}
            onChange={(e) => handleInputChange('client_email', e.target.value)}
            placeholder="client@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Téléphone du client</label>
          <Input
            value={formData.client_phone}
            onChange={(e) => handleInputChange('client_phone', e.target.value)}
            placeholder="+33 6 12 34 56 78"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Ingénieur *</label>
          <Select
            value={formData.engineer_id}
            onChange={(e) => handleInputChange('engineer_id', e.target.value)}
            required
          >
            <option value="">Sélectionner un ingénieur</option>
            {engineers.map(engineer => (
              <option key={engineer.id} value={engineer.id}>
                {engineer.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Date et heure de début *</label>
          <Input
            type="datetime-local"
            value={formData.start_time}
            onChange={(e) => handleInputChange('start_time', e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Date et heure de fin *</label>
          <Input
            type="datetime-local"
            value={formData.end_time}
            onChange={(e) => handleInputChange('end_time', e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Statut</label>
          <Select
            value={formData.status}
            onChange={(e) => handleInputChange('status', e.target.value)}
          >
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmée</option>
            <option value="completed">Terminée</option>
            <option value="cancelled">Annulée</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Notes</label>
        <Textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Notes sur la session..."
          rows={3}
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t border-divider">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={!isFormValid || saving}
        >
          {saving ? 'Enregistrement...' : (booking ? 'Mettre à jour' : 'Créer la réservation')}
        </Button>
      </div>
    </form>
  )
}