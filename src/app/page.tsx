export default function HomePage() {
  return (
    <div style={{ 
      padding: '2rem', 
      backgroundColor: '#0a0a0a', 
      minHeight: '100vh', 
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '600px' }}>
        <div style={{
          width: '80px',
          height: '80px',
          backgroundColor: '#e10a1a',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 2rem'
        }}>
          <span style={{ color: 'white', fontWeight: 'bold', fontSize: '32px' }}>L</span>
        </div>
        
        <h1 style={{ fontSize: '3rem', fontWeight: 'bold', margin: '0 0 1rem 0' }}>
          LEEGACY Studio
        </h1>
        
        <p style={{ fontSize: '1.25rem', color: '#888', margin: '0 0 2rem 0' }}>
          Administration du studio
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a 
            href="/login" 
            style={{
              backgroundColor: '#e10a1a',
              color: 'white',
              padding: '1rem 2rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '16px',
              display: 'inline-block'
            }}
          >
            Se connecter
          </a>
          
          <a 
            href="/test" 
            style={{
              backgroundColor: '#333',
              color: 'white',
              padding: '1rem 2rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '16px',
              display: 'inline-block'
            }}
          >
            Page de test
          </a>
        </div>
        
        <div style={{ marginTop: '2rem', fontSize: '14px', color: '#666' }}>
          <p>Identifiants de test : admin@leegacystudio.com / admin123</p>
        </div>
      </div>
    </div>
  )
}