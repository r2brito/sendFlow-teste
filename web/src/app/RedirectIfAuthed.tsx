import { type ReactNode } from 'react'
import { Box, CircularProgress } from '@mui/material'
import { Navigate } from 'react-router-dom'
import { useAuthUser } from '../features/auth/useAuthUser'

export const RedirectIfAuthed = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuthUser()

  if (loading) {
    return (
      <Box className="flex min-h-[40vh] items-center justify-center">
        <CircularProgress />
      </Box>
    )
  }

  if (user) {
    return <Navigate to="/connections" replace />
  }

  return <>{children}</>
}
