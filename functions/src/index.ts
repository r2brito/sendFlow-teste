import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { setGlobalOptions } from 'firebase-functions/v2'

setGlobalOptions({ region: 'southamerica-east1' })

initializeApp()
const db = getFirestore()

const BATCH_LIMIT = 400

export const processScheduledMessages = onSchedule('every 1 minutes', async () => {
  const now = Timestamp.now()
  const snap = await db
    .collection('messages')
    .where('status', '==', 'scheduled')
    .where('scheduledAt', '<=', now)
    .limit(500)
    .get()

  if (snap.empty) {
    return
  }

  const refs = snap.docs
  for (let i = 0; i < refs.length; i += BATCH_LIMIT) {
    const batch = db.batch()
    const chunk = refs.slice(i, i + BATCH_LIMIT)
    chunk.forEach((docSnap) => {
      batch.update(docSnap.ref, {
        status: 'sent',
        sentAt: now,
      })
    })
    await batch.commit()
  }
})
