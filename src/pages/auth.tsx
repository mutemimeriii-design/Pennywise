
import { useState, type FormEvent } from 'react'
import { Wallet, Eye, EyeOff, ArrowRight } from 'lucide-react'
import './Auth.css'

export interface AuthUser {
  id: string
  name: string
  nickname: string | null
  preferredName: 'FULL_NAME' | 'NICKNAME'
  email: string
}

interface AuthProps {
  onAuthenticated: (user: AuthUser) => void
}

function Auth({ onAuthenticated }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
const [preferredName, setPreferredName] = useState<
  'FULL_NAME' | 'NICKNAME'
>('FULL_NAME')

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!isLogin) {
        const registerResponse = await fetch(
          'http://localhost:4000/api/auth/register',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
  name,
  nickname: nickname.trim() || undefined,
  preferredName,
  email,
  password,
}),
          }
        )

        const registerData = await registerResponse.json()

        if (!registerResponse.ok) {
          throw new Error(registerData.message || 'Registration failed')
        }
      }

      const loginResponse = await fetch(
        'http://localhost:4000/api/auth/login',
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        }
      )

      const loginData = await loginResponse.json()

      if (!loginResponse.ok) {
        throw new Error(loginData.message || 'Login failed')
      }

      onAuthenticated(loginData.user)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <Wallet size={25} />
          </div>
          <h1>Pennywise</h1>
          <p>Make every shilling count.</p>
        </div>

        <div className="auth-heading">
          <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p>
            {isLogin
              ? 'Sign in to continue managing your money.'
              : 'Start your journey towards smarter finances.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
      
{!isLogin && (
  <>
    <div className="auth-field">
      <label htmlFor="name">Full name</label>
      <input
        id="name"
        type="text"
        placeholder="Enter your full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        minLength={2}
        required
      />
    </div>

    <div className="auth-field">
      <label htmlFor="nickname">Nickname (optional)</label>
      <input
        id="nickname"
        type="text"
        placeholder="What do people call you?"
        value={nickname}
        onChange={(e) => {
          setNickname(e.target.value)
          if (!e.target.value.trim()) {
            setPreferredName('FULL_NAME')
          }
        }}
      />
    </div>

    {nickname.trim() && (
      <div className="auth-field">
        <label htmlFor="preferredName">
          How should Pennywise address you?
        </label>
        <select
          id="preferredName"
          value={preferredName}
          onChange={(e) =>
            setPreferredName(
              e.target.value as 'FULL_NAME' | 'NICKNAME'
            )
          }
        >
          <option value="FULL_NAME">Use my full name</option>
          <option value="NICKNAME">Use my nickname</option>
        </select>
      </div>
    )}
  </>
)}

      

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-password">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Sign in'
                : 'Create account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
            }}
          >
            {isLogin ? 'Create account' : 'Sign in'}
          </button>
        </div>

        <p className="auth-footer">
          YOUR MONEY. YOUR CONTROL.
        </p>
      </section>
    </main>
  )
}

export default Auth
