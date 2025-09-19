'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Settings,
  Plus,
  UserPlus
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Réservations', href: '/admin/bookings', icon: Calendar },
  { name: 'Ingénieurs', href: '/admin/engineers', icon: Users },
  { name: 'Paramètres', href: '/admin/settings', icon: Settings },
]

interface AdminNavProps {
  onNewBooking?: () => void
  onNewEngineer?: () => void
}

export function AdminNav({ onNewBooking, onNewEngineer }: AdminNavProps) {
  const pathname = usePathname()

  return (
    <nav className="bg-card border-b border-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and navigation */}
          <div className="flex items-center space-x-8">
            <Link href="/admin/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-accent rounded-ios flex items-center justify-center">
                <span className="text-white font-bold text-sm">L</span>
              </div>
              <span className="text-xl font-bold text-text-primary">LEEGACY Studio</span>
            </Link>
            
            <div className="hidden md:flex space-x-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    <item.icon className="h-4 w-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-3">
            {onNewBooking && (
              <button
                onClick={onNewBooking}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nouvelle réservation</span>
              </button>
            )}
            
            {onNewEngineer && (
              <button
                onClick={onNewEngineer}
                className="btn-secondary flex items-center space-x-2"
              >
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline">Nouvel ingé</span>
              </button>
            )}
            
            <button className="btn-ghost">
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}







