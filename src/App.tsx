
import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import Auth, { type AuthUser } from './pages/auth'

function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(
          'http://localhost:4000/api/auth/me',
          {
            credentials: 'include',
          }
        )

        if (!response.ok) {
          setUser(null)
          return
        }

        const data = await response.json()
        setUser(data.user)
      } catch (error) {
        console.error('Session check failed:', error)
        setUser(null)
      } finally {
        setCheckingSession(false)
      }
    }

    checkSession()
  }, [])

  if (checkingSession) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#0b0b14',
        color: '#b398ff',
      }}>
        Checking your session...
      </div>
    )
  }

  return user ? (
    <Dashboard user={user} />
  ) : (
    <Auth onAuthenticated={setUser} />
  )
}

export default App
