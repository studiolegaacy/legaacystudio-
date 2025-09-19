'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { PageHeader } from '@/components/PageHeader'
import { Clock, Plus, Edit3, Trash2, Copy, Save } from 'lucide-react'

interface Engineer {
  id: string
  name: string
  email: string | null
  phone: string | null
  is_active: boolean
}

interface AvailabilityTemplate {
  id: string
  engineer_id: string
  day_of_week: number // 0 = dimanche, 1 = lundi, etc.
  start_time: string // HH:MM format
  end_time: string // HH:MM format
  is_recurring: boolean
  created_at: string
}

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const HOURS = Array.from({ length: 14 }, (_, i) => {
  const hour = i + 8
  return `${hour.toString().padStart(2, '0')}:00`
})

export default function AvailabilityTemplatesPage() {
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [templates, setTemplates] = useState<AvailabilityTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEngineer, setSelectedEngineer] = useState<string>('')
  const [isCreating, setIsCreating] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<AvailabilityTemplate | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const engineersRes = await fetch('/api/engineers')
      
      if (engineersRes.ok) {
        const engineersData = await engineersRes.json()
        setEngineers(engineersData.filter((e: Engineer) => e.is_active))
        if (engineersData.length > 0) {
          setSelectedEngineer(engineersData[0].id)
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTemplate = async (templateData: Omit<AvailabilityTemplate, 'id' | 'created_at'>) => {
    try {
      const response = await fetch('/api/availability-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData)
      })

      if (response.ok) {
        const newTemplate = await response.json()
        setTemplates(prev => [...prev, newTemplate])
        setIsCreating(false)
      }
    } catch (error) {
      console.error('Error creating template:', error)
    }
  }

  const handleUpdateTemplate = async (templateId: string, updates: Partial<AvailabilityTemplate>) => {
    try {
      const response = await fetch(`/api/availability-templates/${templateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        setTemplates(prev => prev.map(t => t.id === templateId ? { ...t, ...updates } : t))
        setEditingTemplate(null)
      }
    } catch (error) {
      console.error('Error updating template:', error)
    }
  }

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`/api/availability-templates/${templateId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setTemplates(prev => prev.filter(t => t.id !== templateId))
      }
    } catch (error) {
      console.error('Error deleting template:', error)
    }
  }

  const handleCopyTemplate = (template: AvailabilityTemplate) => {
    const newTemplate = {
      ...template,
      id: '',
      created_at: ''
    }
    setEditingTemplate(newTemplate)
    setIsCreating(true)
  }

  const generateWeeklyAvailabilities = async (engineerId: string, weekStart: Date) => {
    try {
      const response = await fetch('/api/availability/generate-weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          engineer_id: engineerId,
          week_start: weekStart.toISOString()
        })
      })

      if (response.ok) {
        // Refresh data
        fetchData()
      }
    } catch (error) {
      console.error('Error generating weekly availabilities:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted">Chargement...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Modèles de Disponibilités" 
        subtitle="Créez des modèles récurrents pour vos ingénieurs"
      />

      {/* Engineer Selection */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <span className="font-medium">Ingénieur :</span>
          <select
            value={selectedEngineer}
            onChange={(e) => setSelectedEngineer(e.target.value)}
            className="input"
          >
            {engineers.map(engineer => (
              <option key={engineer.id} value={engineer.id}>
                {engineer.name}
              </option>
            ))}
          </select>
          <Button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Nouveau modèle
          </Button>
        </div>
      </Card>

      {/* Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates
          .filter(t => t.engineer_id === selectedEngineer)
          .map(template => (
            <Card key={template.id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{DAYS[template.day_of_week]}</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyTemplate(template)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingTemplate(template)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteTemplate(template.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted" />
                  <span>{template.start_time} - {template.end_time}</span>
                </div>
                <div className="text-xs text-muted">
                  {template.is_recurring ? 'Récurrent' : 'Ponctuel'}
                </div>
              </div>
            </Card>
          ))}
      </div>

      {/* Quick Actions */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Actions rapides</h3>
        <div className="flex gap-4">
          <Button
            onClick={() => generateWeeklyAvailabilities(selectedEngineer, new Date())}
            className="flex items-center gap-2"
          >
            <Clock className="h-4 w-4" />
            Générer cette semaine
          </Button>
          <Button
            variant="outline"
            onClick={() => generateWeeklyAvailabilities(selectedEngineer, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))}
            className="flex items-center gap-2"
          >
            <Clock className="h-4 w-4" />
            Générer semaine prochaine
          </Button>
        </div>
      </Card>

      {/* Create/Edit Template Modal */}
      {isCreating && (
        <TemplateForm
          engineerId={selectedEngineer}
          template={editingTemplate}
          onSave={handleCreateTemplate}
          onCancel={() => {
            setIsCreating(false)
            setEditingTemplate(null)
          }}
        />
      )}
    </div>
  )
}

interface TemplateFormProps {
  engineerId: string
  template?: AvailabilityTemplate | null
  onSave: (template: Omit<AvailabilityTemplate, 'id' | 'created_at'>) => void
  onCancel: () => void
}

function TemplateForm({ engineerId, template, onSave, onCancel }: TemplateFormProps) {
  const [formData, setFormData] = useState({
    engineer_id: engineerId,
    day_of_week: template?.day_of_week || 1,
    start_time: template?.start_time || '09:00',
    end_time: template?.end_time || '17:00',
    is_recurring: template?.is_recurring ?? true
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md p-6">
        <h3 className="text-lg font-semibold mb-4">
          {template ? 'Modifier le modèle' : 'Nouveau modèle'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Jour de la semaine</label>
            <select
              value={formData.day_of_week}
              onChange={(e) => setFormData(prev => ({ ...prev, day_of_week: parseInt(e.target.value) }))}
              className="input w-full"
            >
              {DAYS.map((day, index) => (
                <option key={index} value={index}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Heure de début</label>
              <select
                value={formData.start_time}
                onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                className="input w-full"
              >
                {HOURS.map(hour => (
                  <option key={hour} value={hour}>
                    {hour}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Heure de fin</label>
              <select
                value={formData.end_time}
                onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                className="input w-full"
              >
                {HOURS.map(hour => (
                  <option key={hour} value={hour}>
                    {hour}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_recurring"
              checked={formData.is_recurring}
              onChange={(e) => setFormData(prev => ({ ...prev, is_recurring: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="is_recurring" className="text-sm">
              Récurrent (toutes les semaines)
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              {template ? 'Modifier' : 'Créer'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
