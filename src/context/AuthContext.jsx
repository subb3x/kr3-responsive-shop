import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, AUTH_EXPIRED_EVENT, getToken, setToken } from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return undefined
    let cancelled = false
    api('/profile')
      .then(profile => !cancelled && setUser(profile))
      .catch(() => {})
      .finally(() => !cancelled && setChecking(false))
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [])

  const authorize = useCallback(async (action, login, password) => {
    const result = await api(`/${action}`, 'POST', { login, password })
    setToken(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const login = useCallback((name, password) => authorize('login', name, password), [authorize])
  const register = useCallback((name, password) => authorize('register', name, password), [authorize])

  const logout = useCallback(async () => {
    try {
      await api('/logout', 'POST')
    } catch {
    }
    setToken(null)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (name, email) => {
    const profile = await api('/profile', 'PUT', { name, email })
    setUser(profile)
    return profile
  }, [])

  const value = useMemo(
    () => ({ user, checking, login, register, logout, updateProfile }),
    [user, checking, login, register, logout, updateProfile],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth нужно вызывать внутри <AuthProvider>')
  return context
}
