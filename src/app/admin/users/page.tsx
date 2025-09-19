import { supabaseServer } from '@/lib/supabase'
import { PageHeader } from '@/components/PageHeader'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { redirect } from 'next/navigation'

interface AppUser {
  id: string
  email: string
  full_name: string | null
  role: 'admin' | 'manager' | 'staff'
  created_at: string
  updated_at: string
}

async function getCurrentUserRole() {
  const supabase = supabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role
}

async function getUsers(): Promise<AppUser[]> {
  const supabase = supabaseServer()
  const { data: users, error } = await supabase
    .from('app_users')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }

  return users || []
}

export default async function UsersPage() {
  const currentUserRole = await getCurrentUserRole()
  
  // Check if user has admin or manager role
  if (!currentUserRole || !['admin', 'manager'].includes(currentUserRole)) {
    redirect('/admin/dashboard')
  }

  const users = await getUsers()

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive'
      case 'manager': return 'warning'
      case 'staff': return 'default'
      default: return 'secondary'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrateur'
      case 'manager': return 'Manager'
      case 'staff': return 'Staff'
      default: return 'Inconnu'
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Gestion des Utilisateurs" 
        subtitle="Gérez les utilisateurs et leurs rôles"
      />

      <div className="card">
        <h2 className="mb-6">Utilisateurs du système</h2>
        
        <Table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Date d'inscription</th>
              <th>Dernière mise à jour</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td className="font-medium">
                  {user.full_name || 'Non renseigné'}
                </td>
                <td>{user.email}</td>
                <td>
                  <Badge variant={getRoleColor(user.role)}>
                    {getRoleLabel(user.role)}
                  </Badge>
                </td>
                <td>
                  {new Date(user.created_at).toLocaleDateString('fr-FR')}
                </td>
                <td>
                  {new Date(user.updated_at).toLocaleDateString('fr-FR')}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  )
}