import { createContext } from 'react'

export type ConnectionCtx = {
  connectionId: string | null
  setConnectionId: (id: string | null) => void
}

export const ConnectionContext = createContext<ConnectionCtx | null>(null)
