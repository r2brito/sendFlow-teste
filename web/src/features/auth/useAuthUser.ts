import { onAuthStateChanged, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { getFirebaseAuth } from '../../firebase/config'

export type AuthState = {
  user: User | null
  loading: boolean
}

export const useAuthUser = (): AuthState => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(getFirebaseAuth(), (next) => {
      setUser(next)
      setLoading(false)
    })
    return unsub
  }, [])

  return { user, loading }
}
