'use client'

import { useState, useEffect } from 'react'
import { EngineersTableClient } from './table-client'
import { PageHeader } from '@/components/PageHeader'

interface Engineer {
  id: string
  name: string
  email: string | null
  phone: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export default function EngineersPage() {
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEngineers()
  }, [])

  const fetchEngineers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/engineers')
      if (response.ok) {
        const data = await response.json()
        setEngineers(data)
      }
    } catch (error) {
      console.error('Error fetching engineers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateEngineer = async (engineerId: string, updates: any) => {
    try {
      // Update engineer via API
      const response = await fetch(`/api/engineers/${engineerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        // Update local state
        setEngineers(prev => prev.map(engineer => 
          engineer.id === engineerId ? { ...engineer, ...updates } : engineer
        ))
        return true
      }
      return false
    } catch (error) {
      console.error('Error updating engineer:', error)
      return false
    }
  }

  const handleEditEngineer = (engineerId: string) => {
    console.log('Edit engineer:', engineerId)
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Gestion des Ingénieurs" 
        subtitle="Gérez les ingénieurs du studio et leurs disponibilités"
      />

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted">Chargement...</div>
        </div>
      ) : (
        <EngineersTableClient 
          engineers={engineers}
          onEdit={handleEditEngineer}
          onUpdate={handleUpdateEngineer}
        />
      )}
    </div>
  )
}






