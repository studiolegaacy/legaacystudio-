'use client'

import { useState } from 'react'
import { Edit, Euro, Palette, User, Calendar, Clock } from 'lucide-react'
import { Drawer } from '@/components/Drawer'
import { EngineerForm } from './engineer-form'
import { Toggle } from '@/components/Toggle'
import { Button } from '@/components/Button'
import Link from 'next/link'

interface Engineer {
  id: string
  name: string
  email: string | null
  phone: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

interface EngineersTableClientProps {
  engineers: Engineer[]
  onEdit: (engineerId: string) => void
  onUpdate: (engineerId: string, updates: any) => Promise<boolean>
}

export function EngineersTableClient({ engineers, onEdit, onUpdate }: EngineersTableClientProps) {
  const [selectedEngineer, setSelectedEngineer] = useState<Engineer | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const handleEditClick = (engineer: Engineer) => {
    setSelectedEngineer(engineer)
    setIsDrawerOpen(true)
    onEdit(engineer.id)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedEngineer(null)
  }

  const handleSaveEngineer = async (updates: any) => {
    if (!selectedEngineer) return false

    const success = await onUpdate(selectedEngineer.id, updates)
    if (success) {
      handleCloseDrawer()
    }
    return success
  }

  const handleToggleActive = async (engineerId: string, isActive: boolean) => {
    await onUpdate(engineerId, { is_active: isActive })
  }

  if (engineers.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-muted">Aucun ingénieur trouvé</p>
      </div>
    )
  }

  return (
    <>
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Ingénieur</th>
                <th>Contact</th>
                <th>Statut</th>
                <th>Date d'ajout</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {engineers.map((engineer) => (
                <tr key={engineer.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                        <User className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <div className="font-semibold">{engineer.name}</div>
                        <div className="text-muted text-sm">
                          ID: {engineer.id.slice(0, 8)}...
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="space-y-1">
                      {engineer.email && (
                        <div className="text-sm text-muted">{engineer.email}</div>
                      )}
                      {engineer.phone && (
                        <div className="text-sm text-muted">{engineer.phone}</div>
                      )}
                      {!engineer.email && !engineer.phone && (
                        <div className="text-sm text-muted">Aucun contact</div>
                      )}
                    </div>
                  </td>
                  <td>
                    <Toggle
                      isActive={engineer.is_active}
                      onToggle={(isActive) => handleToggleActive(engineer.id, isActive)}
                    />
                  </td>
                  <td>
                    <div className="flex items-center gap-1 text-muted text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(engineer.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/engineers/${engineer.id}/availability`}>
                        <Button variant="outline" size="sm" className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Disponibilités
                        </Button>
                      </Link>
                      <button
                        onClick={() => handleEditClick(engineer)}
                        className="btn-ghost p-2 hover:bg-white/5 rounded-lg transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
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
        title="Modifier l'ingénieur"
        size="md"
      >
        {selectedEngineer && (
          <EngineerForm
            engineer={selectedEngineer}
            onSave={handleSaveEngineer}
            onCancel={handleCloseDrawer}
          />
        )}
      </Drawer>
    </>
  )
}