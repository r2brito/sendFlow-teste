import { useMemo, useState, type ReactNode } from 'react'
import { ConnectionContext } from './connectionState'

export const ConnectionProvider = ({ children }: { children: ReactNode }) => {
  const [connectionId, setConnectionId] = useState<string | null>(null)
  const value = useMemo(
    () => ({
      connectionId,
      setConnectionId,
    }),
    [connectionId],
  )
  return <ConnectionContext.Provider value={value}>{children}</ConnectionContext.Provider>
}
