import { useState } from 'react'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    customer: null,
    token: null,
    role: null,
  })

  function login({ name, email, role }) {
    const customer = { name, email, role }
    setSession({
      customer,
      role,
      token: `demo-token-${Date.now()}`,
    })
  }

  function logout() {
    setSession({ customer: null, token: null, role: null })
  }

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
