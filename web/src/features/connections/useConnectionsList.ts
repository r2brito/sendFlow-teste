import type { DocumentData } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { collection, orderBy, query, where } from 'firebase/firestore'
import { useCallback, useMemo } from 'react'
import { COL_CONNECTIONS } from '../../firebase/collections'
import { getDb } from '../../firebase/config'
import { useFirestoreQuery } from '../../firebase/useFirestoreQuery'
import type { Connection } from '../../types/models'

const mapConnection = (id: string, data: DocumentData): Connection => ({
  id,
  ownerId: String(data.ownerId ?? ''),
  name: String(data.name ?? ''),
  createdAt: (data.createdAt as Timestamp | undefined) ?? null,
})

export const useConnectionsList = (ownerId: string | null) => {
  const mapCb = useCallback((id: string, data: DocumentData) => mapConnection(id, data), [])
  const q = useMemo(() => {
    if (!ownerId) {
      return null
    }
    return query(collection(getDb(), COL_CONNECTIONS), where('ownerId', '==', ownerId), orderBy('createdAt', 'desc'))
  }, [ownerId])
  return useFirestoreQuery(q, mapCb)
}
