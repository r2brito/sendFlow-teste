import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
  type DocumentReference,
  type Firestore,
} from 'firebase/firestore'
import { COL_CONNECTIONS, COL_CONTACTS, COL_MESSAGES } from '../firebase/collections'

const chunkDelete = async (db: Firestore, refs: DocumentReference[]): Promise<void> => {
  const size = 400
  for (let i = 0; i < refs.length; i += size) {
    const batch = writeBatch(db)
    refs.slice(i, i + size).forEach((r) => batch.delete(r))
    await batch.commit()
  }
}

export const deleteConnectionCascade = async (
  db: Firestore,
  ownerId: string,
  connectionId: string,
): Promise<void> => {
  const contactsSnap = await getDocs(
    query(collection(db, COL_CONTACTS), where('ownerId', '==', ownerId), where('connectionId', '==', connectionId)),
  )
  const messagesSnap = await getDocs(
    query(collection(db, COL_MESSAGES), where('ownerId', '==', ownerId), where('connectionId', '==', connectionId)),
  )
  const refs = [...contactsSnap.docs, ...messagesSnap.docs].map((d) => d.ref)
  await chunkDelete(db, refs)
  await deleteDoc(doc(db, COL_CONNECTIONS, connectionId))
}
