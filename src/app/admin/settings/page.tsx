'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Textarea } from '@/components/Textarea'
import { Card } from '@/components/Card'

interface StudioSettings {
  id: number
  studio_name: string
  address: string | null
  phone: string | null
  email: string | null
  website: string | null
  opening_hours: any
  timezone: string
  currency: string
  created_at: string
  updated_at: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<StudioSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [formData, setFormData] = useState({
    studio_name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    timezone: 'Europe/Paris',
    currency: 'EUR'
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
        setFormData({
          studio_name: data.studio_name || '',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          website: data.website || '',
          timezone: data.timezone || 'Europe/Paris',
          currency: data.currency || 'EUR'
        })
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const updatedSettings = await response.json()
        setSettings(updatedSettings)
        setIsDirty(false)
        setShowToast(true)
        setTimeout(() => setShowToast(false), 3000)
      }
    } catch (error) {
      console.error('Error saving settings:', error)
    } finally {
      setSaving(false)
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
        title="Paramètres du Studio" 
        subtitle="Configurez les informations de votre studio"
      />

      {showToast && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          Paramètres sauvegardés avec succès !
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identité */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Identité</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nom du studio</label>
              <Input
                value={formData.studio_name}
                onChange={(e) => handleInputChange('studio_name', e.target.value)}
                placeholder="LEEGACY STUDIO"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Adresse</label>
              <Textarea
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="123 Studio Street, Paris"
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Contact */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Contact</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Téléphone</label>
              <Input
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+33 1 23 45 67 89"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="contact@leegacystudio.com"
                type="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Site web</label>
              <Input
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://leegacystudio.com"
                type="url"
              />
            </div>
          </div>
        </Card>

        {/* Opérationnel */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Opérationnel</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Fuseau horaire</label>
              <select
                value={formData.timezone}
                onChange={(e) => handleInputChange('timezone', e.target.value)}
                className="w-full px-3 py-2 border border-divider rounded-md bg-surface text-text-primary"
              >
                <option value="Europe/Paris">Europe/Paris</option>
                <option value="Europe/London">Europe/London</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Devise</label>
              <select
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                className="w-full px-3 py-2 border border-divider rounded-md bg-surface text-text-primary"
              >
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Actions</h3>
          <div className="space-y-4">
            <Button 
              onClick={handleSave}
              disabled={!isDirty || saving}
              className="w-full"
            >
              {saving ? 'Sauvegarde...' : 'Enregistrer les modifications'}
            </Button>
            {isDirty && (
              <p className="text-sm text-muted">
                Vous avez des modifications non sauvegardées
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}