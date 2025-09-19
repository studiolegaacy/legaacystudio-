'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/Button'
import { PageHeader } from '@/components/PageHeader'
import { Card } from '@/components/Card'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'

interface Engineer {
  id: string
  name: string
  email: string | null
  phone: string | null
  is_active: boolean
}

interface Availability {
  id: string
  engineer_id: string
  start_time: string
  end_time: string
  created_at: string
}

export default function EngineerAvailabilityPage() {
  const params = useParams()
  const router = useRouter()
  const engineerId = params.id as string

  const [engineer, setEngineer] = useState<Engineer | null>(null)
  const [availabilities, setAvailabilities] = useState<Availability[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedStartTime, setSelectedStartTime] = useState('09:00')
  const [selectedEndTime, setSelectedEndTime] = useState('11:00')

  useEffect(() => {
    fetchData()
  }, [engineerId])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [engineerRes, availabilitiesRes] = await Promise.all([
        fetch(`/api/engineers/${engineerId}`),
        fetch(`/api/availability?engineer_id=${engineerId}`)
      ])

      if (engineerRes.ok) {
        const engineerData = await engineerRes.json()
        setEngineer(engineerData)
      }

      if (availabilitiesRes.ok) {
        const availabilitiesData = await availabilitiesRes.json()
        setAvailabilities(availabilitiesData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddAvailability = async () => {
    try {
      const startDateTime = new Date(`${selectedDate}T${selectedStartTime}`).toISOString()
      const endDateTime = new Date(`${selectedDate}T${selectedEndTime}`).toISOString()

      const response = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          engineer_id: engineerId,
          start_time: startDateTime,
          end_time: endDateTime
        })
      })

      if (response.ok) {
        const newAvailability = await response.json()
        setAvailabilities(prev => [...prev, newAvailability])
      }
    } catch (error) {
      console.error('Error adding availability:', error)
    }
  }

  const handleDeleteAvailability = async (availabilityId: string) => {
    try {
      const response = await fetch(`/api/availability?id=${availabilityId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setAvailabilities(prev => prev.filter(a => a.id !== availabilityId))
      }
    } catch (error) {
      console.error('Error deleting availability:', error)
    }
  }

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDate = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted">Chargement...</div>
      </div>
    )
  }

  if (!engineer) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">Ingénieur non trouvé</p>
        <Button onClick={() => router.back()} className="mt-4">
          Retour
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <PageHeader 
          title={`Disponibilités - ${engineer.name}`}
          subtitle="Gérez les créneaux disponibles de cet ingénieur"
        />
      </div>

      {/* Add Availability Form */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Ajouter un créneau</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Heure de début</label>
            <input
              type="time"
              value={selectedStartTime}
              onChange={(e) => setSelectedStartTime(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Heure de fin</label>
            <input
              type="time"
              value={selectedEndTime}
              onChange={(e) => setSelectedEndTime(e.target.value)}
              className="input w-full"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleAddAvailability}
              className="w-full flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Ajouter (2h min)
            </Button>
          </div>
        </div>
      </Card>

      {/* Availabilities List */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Créneaux disponibles</h3>
        {availabilities.length === 0 ? (
          <p className="text-muted text-center py-8">Aucun créneau disponible</p>
        ) : (
          <div className="space-y-3">
            {availabilities.map((availability) => (
              <div
                key={availability.id}
                className="flex items-center justify-between p-4 bg-surface rounded-lg border border-divider"
              >
                <div>
                  <div className="font-medium">
                    {formatDate(availability.start_time)}
                  </div>
                  <div className="text-sm text-muted">
                    {formatTime(availability.start_time)} - {formatTime(availability.end_time)}
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteAvailability(availability.id)}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}