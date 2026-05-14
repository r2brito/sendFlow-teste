import type { DocumentData } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { collection, orderBy, query, where } from 'firebase/firestore'
import { useCallback, useMemo } from 'react'
import { COL_CONTACTS } from '../../firebase/collections'
import { getDb } from '../../firebase/config'
import { useFirestoreQuery } from '../../firebase/useFirestoreQuery'
import type { Contact } from '../../types/models'

const mapContact = (id: string, data: DocumentData): Contact => ({
  id,
  ownerId: String(data.ownerId ?? ''),
  connectionId: String(data.connectionId ?? ''),
  name: String(data.name ?? ''),
  phone: String(data.phone ?? ''),
  createdAt: (data.createdAt as Timestamp | undefined) ?? null,
})

export const useContactsList = (ownerId: string | null, connectionId: string | null) => {
  const mapCb = useCallback((id: string, data: DocumentData) => mapContact(id, data), [])
  const q = useMemo(() => {
    if (!ownerId || !connectionId) {
      return null
    }
    return query(
      collection(getDb(), COL_CONTACTS),
      where('ownerId', '==', ownerId),
      where('connectionId', '==', connectionId),
      orderBy('createdAt', 'desc'),
    )
  }, [ownerId, connectionId])
  return useFirestoreQuery(q, mapCb)
}
