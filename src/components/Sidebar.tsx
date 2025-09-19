'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Settings,
  Megaphone,
  Shield,
  BookOpen
} from 'lucide-react'

const navigation = [
  { name: 'Tableau de bord', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Calendrier', href: '/admin/calendar', icon: Calendar },
  { name: 'Réservations', href: '/admin/bookings', icon: BookOpen },
  { name: 'Ingénieurs', href: '/admin/engineers', icon: Users },
  { name: 'Annonces', href: '/admin/announcements', icon: Megaphone },
  { name: 'Utilisateurs', href: '/admin/users', icon: Shield },
  { name: 'Paramètres', href: '/admin/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="sidebar">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-[var(--accent)] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">L</span>
          </div>
          <span className="text-lg font-semibold">LEEGACY Studio</span>
        </div>
        
        <nav>
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
