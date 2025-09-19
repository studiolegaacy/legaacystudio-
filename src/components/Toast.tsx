'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onClose: () => void
  duration?: number
}

export function Toast({ message, type, onClose, duration = 2500 }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 300) // Wait for animation to complete
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300)
  }

  const Icon = type === 'success' ? CheckCircle : XCircle
  const bgColor = type === 'success' 
    ? 'bg-green-500/20 border-green-500/30' 
    : 'bg-red-500/20 border-red-500/30'
  const textColor = type === 'success' ? 'text-green-400' : 'text-red-400'
  const iconColor = type === 'success' ? 'text-green-400' : 'text-red-400'

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
      isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
    }`}>
      <div className={`
        ${bgColor} ${textColor}
        border rounded-xl px-4 py-3 shadow-lg backdrop-blur-sm
        flex items-center gap-3 min-w-[300px] max-w-[400px]
      `}>
        <Icon className={`h-5 w-5 ${iconColor} flex-shrink-0`} />
        <span className="text-sm font-medium flex-1">{message}</span>
        <button
          onClick={handleClose}
          className="text-muted hover:text-white transition-colors p-1 rounded"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
