import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import './LoginPage.css'

function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('Aarav Patel')
  const [email, setEmail] = useState('aarav@example.com')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('customer')

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  }

  function handleSubmit(event) {
    event.preventDefault()
    login({ name: name.trim(), email: email.trim(), role: selectedRole })
    navigate(selectedRole === 'agent' ? '/agent' : '/book', { replace: true })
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
          <p className="login-intro">Use the demo form to explore the customer and agent experience.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-name">Your name</label>
            <input
              id="login-name"
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Aarav Patel"
              required
              value={name}
            />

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

            <label htmlFor="login-role">Sign in as</label>
            <select
              id="login-role"
              onChange={(event) => setSelectedRole(event.target.value)}
              value={selectedRole}
            >
              <option value="customer">Customer</option>
              <option value="agent">Delivery agent</option>
            </select>

            <button className="primary-button login-submit" type="submit">
              Continue <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="demo-hint">
            <span className="hint-dot" />
            Temporary demo sign-in — no account or API required.
          </div>
        </div>
        <p className="login-footnote">SwiftParcel Courier Booking &amp; Tracking</p>
      </section>
    </main>
  )
}

export default LoginPage
