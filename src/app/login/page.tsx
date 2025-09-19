'use client'

import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('admin@leegacystudio.com')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    // Simple login check
    if (email === 'admin@leegacystudio.com' && password === 'admin123') {
      // Store session
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_session', 'true')
        setSuccess(true)
        
        // Redirect after a short delay
        setTimeout(() => {
          window.location.href = '/admin/dashboard'
        }, 1000)
      }
    } else {
      setError('Identifiants incorrects')
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#0a0a0a',
        color: 'white'
      }}>
        <div style={{
          backgroundColor: '#1a1a1a',
          padding: '2rem',
          borderRadius: '8px',
          width: '100%',
          maxWidth: '400px',
          border: '1px solid #333',
          textAlign: 'center'
        }}>
          <div style={{ color: '#22c55e', fontSize: '48px', marginBottom: '1rem' }}>✓</div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 1rem 0' }}>
            Connexion réussie !
          </h1>
          <p style={{ color: '#888', margin: 0 }}>
            Redirection vers le tableau de bord...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#0a0a0a',
      color: 'white'
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        padding: '2rem',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '400px',
        border: '1px solid #333'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#e10a1a',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>L</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>LEEGACY Studio</h1>
          <p style={{ color: '#888', margin: 0 }}>Connexion à l'administration</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '0.5rem' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@leegacystudio.com"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #333',
                borderRadius: '4px',
                backgroundColor: '#2a2a2a',
                color: 'white',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '0.5rem' }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #333',
                borderRadius: '4px',
                backgroundColor: '#2a2a2a',
                color: 'white',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {error && (
            <div style={{ color: '#ff4444', fontSize: '14px', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: loading ? '#666' : '#e10a1a',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '12px', color: '#888' }}>
          <p style={{ margin: 0 }}>Accès réservé aux administrateurs</p>
          <p style={{ margin: '0.5rem 0 0 0' }}>Test: admin@leegacystudio.com / admin123</p>
        </div>
      </div>
    </div>
  )
}