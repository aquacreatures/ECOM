import { useCallback, useEffect, useState } from 'react'
import { apiRequest, getAuthToken, setAuthToken } from '../lib/api'

export interface CustomerUser {
  id: string
  email: string
  fullName: string
  phone?: string
  role?: 'customer' | 'admin'
}

const AUTH_EVENT = 'aquacreatures-customer-auth-change'

export function useCustomerAuth() {
  const [customer, setCustomer] = useState<CustomerUser | null>(null)
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()))

  const loadMe = useCallback(async () => {
    const token = getAuthToken()
    if (!token) {
      setCustomer(null)
      setLoading(false)
      return
    }
    try {
      const { user } = await apiRequest<{ user: CustomerUser }>('/auth/me')
      setCustomer(user)
    } catch {
      setAuthToken(null)
      setCustomer(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMe()
    const onAuthChange = () => {
      loadMe()
    }
    window.addEventListener(AUTH_EVENT, onAuthChange)
    return () => window.removeEventListener(AUTH_EVENT, onAuthChange)
  }, [loadMe])

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user } = await apiRequest<{ token: string; user: CustomerUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    })
    setAuthToken(token)
    setCustomer(user)
    window.dispatchEvent(new Event(AUTH_EVENT))
    return user
  }, [])

  const register = useCallback(
    async (input: { fullName: string; email: string; phone?: string; password: string }) => {
      const { token, user } = await apiRequest<{ token: string; user: CustomerUser }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
      )
      setAuthToken(token)
      setCustomer(user)
      window.dispatchEvent(new Event(AUTH_EVENT))
      return user
    },
    [],
  )

  const signOut = useCallback(async () => {
    setAuthToken(null)
    setCustomer(null)
    window.dispatchEvent(new Event(AUTH_EVENT))
  }, [])

  return { customer, loading, signIn, register, signOut }
}
