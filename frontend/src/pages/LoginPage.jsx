import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiRequest } from '../services/api'
import './LoginPage.css'

function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.message || 'Unable to sign in. Please try again.')
      }

      if (!responseData.token || !responseData.customer) {
        throw new Error('The server returned an invalid login response.')
      }

      login({ customer: responseData.customer, token: responseData.token })
      navigate(responseData.customer.role === 'agent' ? '/agent' : '/book', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>swift<span className="brand-accent">parcel</span></span>
        </div>
        <div className="visual-copy">
          <span className="eyebrow light-eyebrow">DELIVERY, MADE SIMPLE</span>
          <h1>Every parcel has a story.<br />Let&apos;s move it forward.</h1>
          <p>Book, track, and manage your deliveries with a little more peace of mind.</p>
        </div>
        <div className="delivery-note">
          <span className="note-icon" aria-hidden="true">↗</span>
          <span>Carefully handled.<br /><strong>Right on time.</strong></span>
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <span className="eyebrow">WELCOME TO SWIFTPARCEL</span>
          <h2>Sign in to continue</h2>
          <p className="login-intro">Sign in with your SwiftParcel account to manage deliveries.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter any demo password"
              required
              type="password"
              value={password}
            />

            <button className="primary-button login-submit" disabled={loading} type="submit">
              {loading ? 'Signing in…' : 'Continue'} <span aria-hidden="true">→</span>
            </button>
          </form>

          {error && <p className="login-error" role="alert">{error}</p>}
          <p className="login-footnote">Use the registered email and password for your account.</p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
