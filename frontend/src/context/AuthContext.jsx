import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const API_URL = 'http://localhost:8000/account.php'

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)

  const request = async (path, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }

    try {
      const response = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: 'include' })
      const result = await response.json()
      if (!response.ok) return { status: 0, message: result.message || 'Sunucu isteği işleyemedi.' }
      return result
    } catch {
      return { status: 0, message: 'Sunucuya bağlanılamadı. Backend çalışıyor ve bağlantısı erişilebilir mi kontrol edin.' }
    }
  }

  useEffect(() => {
    request('/me').then((result) => {
      if (result.status === 1) {
        setAccount(result.account)
      } else {
        setAccount(null)
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const saveSession = (result) => {
    setAccount(result.account)
  }

  const requestRegistrationCode = async (name, email, password) => request('/register/request', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  })

  const verifyRegistrationCode = async (email, code) => {
    const result = await request('/register/verify', {
      method: 'POST',
      body: JSON.stringify({ email, code })
    })
    if (result.status === 1) saveSession(result)
    return result
  }

  const login = async (name, password) => {
    const result = await request('/login', {
      method: 'POST',
      body: JSON.stringify({ name, identifier: name, password })
    })
    if (result.status === 1) saveSession(result)
    return result
  }

  const updateProfile = async (profile) => {
    const result = await request('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile)
    })
    if (result.status === 1) {
      setAccount(result.account)
    }
    return result
  }

  const logout = async () => {
    await request('/logout', { method: 'POST', body: '{}' })
    setAccount(null)
  }

  const requestResetCode = (email) => request('/password/request', {
    method: 'POST',
    body: JSON.stringify({ email })
  })

  const verifyResetCode = (email, code) => request('/password/verify', {
    method: 'POST',
    body: JSON.stringify({ email, code })
  })

  const resetPassword = (email, code, password) => request('/password/reset', {
    method: 'POST',
    body: JSON.stringify({ email, code, password })
  })

  return (
    <AuthContext.Provider value={{ account, loading, register: async () => ({ status: 0, message: 'Lütfen e-posta doğrulama akışını kullanın.' }), requestRegistrationCode, verifyRegistrationCode, login, updateProfile, logout, requestResetCode, verifyResetCode, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
