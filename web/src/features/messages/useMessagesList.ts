import type { DocumentData } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { collection, orderBy, query, where } from 'firebase/firestore'
import { useCallback, useMemo } from 'react'
import { COL_MESSAGES } from '../../firebase/collections'
import { getDb } from '../../firebase/config'
import { useFirestoreQuery } from '../../firebase/useFirestoreQuery'
import type { Message, MessageStatus } from '../../types/models'

const mapMessage = (id: string, data: DocumentData): Message => ({
  id,
  ownerId: String(data.ownerId ?? ''),
  connectionId: String(data.connectionId ?? ''),
  contactIds: Array.isArray(data.contactIds) ? data.contactIds.map(String) : [],
  body: String(data.body ?? ''),
  status: (data.status === 'scheduled' ? 'scheduled' : 'sent') as MessageStatus,
  scheduledAt: (data.scheduledAt as Timestamp | undefined) ?? null,
  sentAt: (data.sentAt as Timestamp | undefined) ?? null,
  createdAt: (data.createdAt as Timestamp | undefined) ?? null,
})

export const useMessagesList = (ownerId: string | null, connectionId: string | null) => {
  const mapCb = useCallback((id: string, data: DocumentData) => mapMessage(id, data), [])
  const q = useMemo(() => {
    if (!ownerId || !connectionId) {
      return null
    }
    return query(
      collection(getDb(), COL_MESSAGES),
      where('ownerId', '==', ownerId),
      where('connectionId', '==', connectionId),
      orderBy('createdAt', 'desc'),
    )
  }, [ownerId, connectionId])
  return useFirestoreQuery(q, mapCb)
}
