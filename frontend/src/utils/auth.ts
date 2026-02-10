export type Role = 'student' | 'shop'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: Role
  department?: string
  registerNumber?: string
  phone?: string
}

export type AuthResponse = {
  token: string
  user: AuthUser
}

const AUTH_STORAGE_KEY = 'xerox_app_auth'

export const getStoredAuth = (): AuthResponse | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthResponse
  } catch (error) {
    console.error('Failed to read auth from storage', error)
    return null
  }
}

export const saveAuthState = (payload: AuthResponse) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload))
}

export const clearStoredAuth = () => localStorage.removeItem(AUTH_STORAGE_KEY)

