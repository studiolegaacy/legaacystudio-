'use client'

import { Sidebar } from '@/components/Sidebar'
import { Button } from '@/components/Button'
import { Plus, UserPlus, Calendar, Settings } from 'lucide-react'
import Link from 'next/link'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex">
      <Sidebar />
      
      <div className="main-content flex-1">
        <header className="header">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold">Administration</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/admin/calendar">
              <Button variant="ghost" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Calendrier
              </Button>
            </Link>
            <Button variant="ghost" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nouvelle réservation
            </Button>
            <Button variant="ghost" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Type d'événement
            </Button>
            <Button variant="ghost" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Nouvel ingé
            </Button>
            <Button variant="ghost">
              Se déconnecter
            </Button>
          </div>
        </header>
        
        <main className="content">
          {children}
        </main>
      </div>
    </div>
  )
}