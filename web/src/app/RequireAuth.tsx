import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthUser } from '../features/auth/useAuthUser'
import { Box, CircularProgress } from '@mui/material'

export const RequireAuth = () => {
  const { user, loading } = useAuthUser()
  const location = useLocation()

  if (loading) {
    return (
      <Box className="flex min-h-[40vh] items-center justify-center">
        <CircularProgress />
      </Box>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
