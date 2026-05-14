import { useContext } from 'react'
import { ConnectionContext, type ConnectionCtx } from './connectionState'

export const useActiveConnection = (): ConnectionCtx => {
  const ctx = useContext(ConnectionContext)
  if (!ctx) {
    throw new Error('useActiveConnection must be used within ConnectionProvider')
  }
  return ctx
}
