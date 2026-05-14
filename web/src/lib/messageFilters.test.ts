import { describe, expect, it } from 'vitest'
import type { Message } from '../types/models'
import { filterMessagesByTab } from './messageFilters'

const base = (over: Partial<Message>): Message => ({
  id: '1',
  ownerId: 'u',
  connectionId: 'c',
  contactIds: [],
  body: 'hi',
  status: 'sent',
  scheduledAt: null,
  sentAt: null,
  createdAt: null,
  ...over,
})

describe('filterMessagesByTab', () => {
  it('returns all when tab is all', () => {
    const list = [base({ id: 'a', status: 'sent' }), base({ id: 'b', status: 'scheduled' })]
    expect(filterMessagesByTab(list, 'all')).toHaveLength(2)
  })

  it('filters by scheduled', () => {
    const list = [base({ id: 'a', status: 'sent' }), base({ id: 'b', status: 'scheduled' })]
    expect(filterMessagesByTab(list, 'scheduled').map((m) => m.id)).toEqual(['b'])
  })
})
