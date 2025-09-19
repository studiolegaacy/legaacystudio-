export default function DashboardPage() {
  return (
    <div style={{ 
      padding: '2rem', 
      backgroundColor: '#0a0a0a', 
      minHeight: '100vh', 
      color: 'white'
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>Tableau de bord</h1>
        <p style={{ color: '#888', margin: 0 }}>Vue d'ensemble de votre studio</p>
      </div>

      {/* KPI Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '1.5rem', 
        marginBottom: '2rem' 
      }}>
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          padding: '1.5rem', 
          borderRadius: '8px',
          border: '1px solid #333'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#888', margin: '0 0 0.5rem 0' }}>
            Réservations Total
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>12</p>
        </div>
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          padding: '1.5rem', 
          borderRadius: '8px',
          border: '1px solid #333'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#888', margin: '0 0 0.5rem 0' }}>
            Confirmées
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>8</p>
        </div>
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          padding: '1.5rem', 
          borderRadius: '8px',
          border: '1px solid #333'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#888', margin: '0 0 0.5rem 0' }}>
            Revenus du Mois
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>€3,600</p>
        </div>
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          padding: '1.5rem', 
          borderRadius: '8px',
          border: '1px solid #333'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#888', margin: '0 0 0.5rem 0' }}>
            En Attente
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>4</p>
        </div>
      </div>

      {/* Recent Bookings */}
      <div style={{ 
        backgroundColor: '#1a1a1a', 
        padding: '1.5rem', 
        borderRadius: '8px',
        border: '1px solid #333'
      }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 1.5rem 0' }}>
          Réservations Récentes
        </h2>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #333' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '500', color: '#888' }}>Client</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '500', color: '#888' }}>Date/Heure</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '500', color: '#888' }}>Durée</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '500', color: '#888' }}>Montant</th>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '500', color: '#888' }}>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>Marie Dubois</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>+33 6 12 34 56 78</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div>20/01/2025</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>14:00</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>3h</td>
                <td style={{ padding: '0.75rem' }}>€105</td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ 
                    backgroundColor: '#22c55e', 
                    color: 'white', 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    Confirmée
                  </span>
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>Pierre Martin</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>+33 6 87 65 43 21</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div>21/01/2025</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>10:00</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>2h</td>
                <td style={{ padding: '0.75rem' }}>€70</td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ 
                    backgroundColor: '#f59e0b', 
                    color: 'white', 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    En attente
                  </span>
                </td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>Sophie Laurent</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>+33 6 98 76 54 32</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <div>
                    <div>22/01/2025</div>
                    <div style={{ color: '#888', fontSize: '14px' }}>16:00</div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem' }}>4h</td>
                <td style={{ padding: '0.75rem' }}>€140</td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ 
                    backgroundColor: '#22c55e', 
                    color: 'white', 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    Confirmée
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ 
        marginTop: '2rem', 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '1rem' 
      }}>
        <a href="/admin/bookings" style={{
          backgroundColor: '#1a1a1a',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #333',
          textDecoration: 'none',
          color: 'white',
          display: 'block',
          transition: 'background-color 0.2s'
        }}>
          <h3 style={{ fontWeight: '600', margin: '0 0 0.5rem 0' }}>Gestion des Réservations</h3>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Gérez toutes les réservations du studio</p>
        </a>
        <a href="/admin/engineers" style={{
          backgroundColor: '#1a1a1a',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #333',
          textDecoration: 'none',
          color: 'white',
          display: 'block',
          transition: 'background-color 0.2s'
        }}>
          <h3 style={{ fontWeight: '600', margin: '0 0 0.5rem 0' }}>Gestion des Ingénieurs</h3>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Gérez les ingénieurs et leurs disponibilités</p>
        </a>
        <a href="/admin/settings" style={{
          backgroundColor: '#1a1a1a',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #333',
          textDecoration: 'none',
          color: 'white',
          display: 'block',
          transition: 'background-color 0.2s'
        }}>
          <h3 style={{ fontWeight: '600', margin: '0 0 0.5rem 0' }}>Paramètres</h3>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Configurez les paramètres du studio</p>
        </a>
      </div>
    </div>
  )
}