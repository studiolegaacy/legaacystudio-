'use client'

import { useState } from 'react'
import { User, Euro, Palette, Save, X, Eye, EyeOff } from 'lucide-react'

interface Engineer {
  id: string
  name: string
  hourly_rate: number
  color: string
  is_active: boolean
  created_at: string
}

interface EngineerFormProps {
  engineer: Engineer
  onSave: (updates: any) => Promise<boolean>
  onCancel: () => void
}

const predefinedColors = [
  '#e10a1a', // LEEGACY Red
  '#007aff', // Blue
  '#34c759', // Green
  '#ff9500', // Orange
  '#af52de', // Purple
  '#ff2d92', // Pink
  '#5ac8fa', // Light Blue
  '#ffcc00', // Yellow
  '#ff3b30', // Red
  '#8e8e93', // Gray
]

export function EngineerForm({ engineer, onSave, onCancel }: EngineerFormProps) {
  const [formData, setFormData] = useState({
    name: engineer.name,
    hourly_rate: engineer.hourly_rate,
    color: engineer.color,
    is_active: engineer.is_active
  })
  const [isLoading, setIsLoading] = useState(false)
  const [customColor, setCustomColor] = useState(engineer.color)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const updates = {
        ...formData,
        color: customColor
      }

      const success = await onSave(updates)
      if (!success) {
        alert('Erreur lors de la mise à jour de l\'ingénieur')
      }
    } catch (error) {
      console.error('Error updating engineer:', error)
      alert('Erreur lors de la mise à jour de l\'ingénieur')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Engineer Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center">
          <User className="h-5 w-5 mr-2 text-accent" />
          Informations de l'ingénieur
        </h3>
        
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Nom complet
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="input w-full"
            required
            placeholder="Nom de l'ingénieur"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Tarif horaire (€)
            </label>
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
              <input
                type="number"
                min="20"
                max="100"
                step="5"
                value={formData.hourly_rate}
                onChange={(e) => setFormData(prev => ({ ...prev, hourly_rate: parseInt(e.target.value) || 35 }))}
                className="input w-full pl-10"
                required
              />
            </div>
            <p className="text-xs text-text-secondary mt-1">Recommandé: €35-€50/heure</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Statut
            </label>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, is_active: !prev.is_active }))}
                className={`flex items-center space-x-2 px-4 py-2 rounded-ios transition-colors ${
                  formData.is_active 
                    ? 'bg-success/20 text-success border border-success/30' 
                    : 'bg-error/20 text-error border border-error/30'
                }`}
              >
                {formData.is_active ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span>Actif</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span>Inactif</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-text-secondary mt-1">
              {formData.is_active ? 'L\'ingénieur peut recevoir des réservations' : 'L\'ingénieur ne reçoit plus de réservations'}
            </p>
          </div>
        </div>
      </div>

      {/* Color Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary flex items-center">
          <Palette className="h-5 w-5 mr-2 text-accent" />
          Couleur d'identification
        </h3>
        
        {/* Predefined Colors */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-3">
            Couleurs prédéfinies
          </label>
          <div className="grid grid-cols-5 gap-3">
            {predefinedColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setCustomColor(color)}
                className={`w-12 h-12 rounded-ios border-2 transition-all ${
                  customColor === color ? 'border-white scale-110' : 'border-divider'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Custom Color */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Couleur personnalisée
          </label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="w-12 h-12 rounded-ios border border-divider bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="input flex-1 font-mono text-sm"
              placeholder="#e10a1a"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="card bg-card-hover">
          <p className="text-sm text-text-secondary mb-2">Aperçu</p>
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 rounded-ios flex items-center justify-center text-white font-semibold"
              style={{ backgroundColor: customColor }}
            >
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-text-primary">{formData.name}</p>
              <p className="text-text-secondary text-sm">
                €{formData.hourly_rate}/heure • {formData.is_active ? 'Actif' : 'Inactif'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-divider">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary flex items-center space-x-2"
          disabled={isLoading}
        >
          <X className="h-4 w-4" />
          Annuler
        </button>
        <button
          type="submit"
          className="btn-primary flex items-center space-x-2"
          disabled={isLoading}
        >
          <Save className="h-4 w-4" />
          {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
        </button>
      </div>
    </form>
  )
}







