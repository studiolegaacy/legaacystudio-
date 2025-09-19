'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/Button'
import { Badge } from '@/components/Badge'
import { Table } from '@/components/Table'
import { Tabs } from '@/components/Tabs'
import { Textarea } from '@/components/Textarea'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import ReactMarkdown from 'react-markdown'

interface Announcement {
  id: string
  title: string
  content: string
  is_active: boolean
  priority: 'low' | 'normal' | 'high' | 'urgent'
  created_at: string
  updated_at: string
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('list')
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'normal' as const,
    is_active: true
  })
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/announcements')
      if (response.ok) {
        const data = await response.json()
        setAnnouncements(data)
      }
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAnnouncement = async () => {
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setFormData({ title: '', content: '', priority: 'normal', is_active: true })
        setActiveTab('list')
        setShowToast(true)
        setTimeout(() => setShowToast(false), 3000)
        fetchAnnouncements()
      }
    } catch (error) {
      console.error('Error creating announcement:', error)
    }
  }

  const handleUpdateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      const response = await fetch(`/api/announcements/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        fetchAnnouncements()
      }
    } catch (error) {
      console.error('Error updating announcement:', error)
    }
  }

  const handleDeleteAnnouncement = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
      try {
        const response = await fetch(`/api/announcements/${id}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          fetchAnnouncements()
        }
      } catch (error) {
        console.error('Error deleting announcement:', error)
      }
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive'
      case 'high': return 'warning'
      case 'normal': return 'default'
      case 'low': return 'secondary'
      default: return 'default'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgent'
      case 'high': return 'Élevée'
      case 'normal': return 'Normale'
      case 'low': return 'Faible'
      default: return 'Normale'
    }
  }

  const tabs = [
    {
      id: 'list',
      label: 'Liste',
      content: (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Annonces</h2>
            <Button onClick={() => setActiveTab('create')}>
              Nouvelle annonce
            </Button>
          </div>
          
          {loading ? (
            <div className="text-center py-8 text-muted">Chargement...</div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {announcements.map((announcement) => (
                  <tr key={announcement.id}>
                    <td className="font-medium">{announcement.title}</td>
                    <td>
                      <Badge variant={getPriorityColor(announcement.priority)}>
                        {getPriorityLabel(announcement.priority)}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={announcement.is_active ? 'default' : 'secondary'}>
                        {announcement.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>{new Date(announcement.created_at).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingAnnouncement(announcement)
                            setActiveTab('edit')
                          }}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateAnnouncement(announcement.id, { is_active: !announcement.is_active })}
                        >
                          {announcement.is_active ? 'Désactiver' : 'Activer'}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteAnnouncement(announcement.id)}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      )
    },
    {
      id: 'create',
      label: 'Créer',
      content: (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold">Nouvelle annonce</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Titre</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Titre de l'annonce"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priorité</label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
              >
                <option value="low">Faible</option>
                <option value="normal">Normale</option>
                <option value="high">Élevée</option>
                <option value="urgent">Urgente</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contenu (Markdown)</label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Contenu de l'annonce en Markdown..."
              rows={8}
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              />
              <span className="text-sm">Activer immédiatement</span>
            </label>
          </div>

          <div className="flex gap-4">
            <Button onClick={handleCreateAnnouncement}>
              Créer l'annonce
            </Button>
            <Button variant="outline" onClick={() => setActiveTab('list')}>
              Annuler
            </Button>
          </div>
        </div>
      )
    },
    {
      id: 'preview',
      label: 'Prévisualisation',
      content: (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Prévisualisation</h2>
          <div className="border rounded-lg p-6 bg-card">
            <h3 className="text-xl font-bold mb-4">{formData.title || 'Titre de l\'annonce'}</h3>
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown>{formData.content || 'Contenu de l\'annonce...'}</ReactMarkdown>
            </div>
          </div>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Gestion des Annonces" 
        subtitle="Créez et gérez les annonces du studio"
      />

      {showToast && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          Annonce créée avec succès !
        </div>
      )}

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  )
}