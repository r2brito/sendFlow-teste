import type { DocumentData } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { onSnapshot, type Query } from 'firebase/firestore'

export const useFirestoreQuery = <T>(
  q: Query | null,
  mapDoc: (id: string, data: DocumentData) => T,
): { items: T[]; loading: boolean; error: Error | null } => {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!q) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsub = onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => mapDoc(d.id, d.data())))
        setLoading(false)
        setError(null)
      },
      (err) => {
        setError(err instanceof Error ? err : new Error(String(err)))
        setLoading(false)
      },
    )
    return unsub
  }, [q, mapDoc])

  return { items, loading, error }
}
