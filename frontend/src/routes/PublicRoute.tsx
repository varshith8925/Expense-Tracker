import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../hooks/redux'

export function PublicRoute() {
  const { status } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (status === 'authenticated') {
    const state = location.state as { from?: string } | null
    return <Navigate to={state?.from || '/'} replace />
  }

  return <Outlet />
}
