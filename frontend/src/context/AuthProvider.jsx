import { useCallback, useState } from 'react'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    customer: null,
    token: null,
    role: null,
  })

  const login = useCallback(({ customer, token }) => {
    setSession({
      customer,
      role: customer.role,
      token,
    })
  }, [])

  const logout = useCallback(() => {
    setSession({ customer: null, token: null, role: null })
  }, [])

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
