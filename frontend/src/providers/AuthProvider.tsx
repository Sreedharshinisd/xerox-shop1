import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { clearStoredAuth, getStoredAuth, saveAuthState } from '../utils/auth'
import type { AuthResponse, AuthUser, Role } from '../utils/auth'

type AuthContextShape = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  setAuth: (payload: AuthResponse) => void
  logout: () => void
  isRole: (role: Role) => boolean
}

const AuthContext = createContext<AuthContextShape | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = getStoredAuth()
    if (stored) {
      setUser(stored.user)
      setToken(stored.token)
    }
    setLoading(false)
  }, [])

  const setAuth = useCallback((payload: AuthResponse) => {
    setUser(payload.user)
    setToken(payload.token)
    saveAuthState(payload)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    clearStoredAuth()
  }, [])

  const isRole = useCallback((role: Role) => user?.role === role, [user])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      setAuth,
      logout,
      isRole,
    }),
    [user, token, loading, setAuth, logout, isRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

