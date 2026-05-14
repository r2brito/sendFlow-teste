import type { Message, MessageStatus } from '../types/models'

export type MessageFilterTab = 'all' | MessageStatus

export const filterMessagesByTab = (items: Message[], tab: MessageFilterTab): Message[] => {
  if (tab === 'all') {
    return items
  }
  return items.filter((m) => m.status === tab)
}
