import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ProfilePage } from './pages/ProfilePage'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { PublicRoute } from './routes/PublicRoute'
import { useAppDispatch, useAppSelector } from './hooks/redux'
import { getCurrentUser, unauthorized } from './features/auth/authSlice'
import { GroupsPage } from './features/groups/pages/GroupsPage'
import { GroupDetailPage } from './features/groups/pages/GroupDetailPage'
import { SettlementsPage } from './features/settlements/pages/SettlementsPage'
import { BalancesPage } from './features/balances/pages/BalancesPage'
import { NotificationsPage } from './features/notifications/pages/NotificationsPage'
import { WalletPage } from './features/wallet/pages/WalletPage'
import { TransactionsPage } from './features/wallet/pages/TransactionsPage'
import { HomePage } from './pages/HomePage'

function HomeRoute() {
  const { status } = useAppSelector((state) => state.auth)
  if (status === 'authenticated') return <DashboardPage />
  if (status === 'checking') return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#233451] border-r-transparent" /></div>
  return <HomePage />
}

function App() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { status } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (status === 'checking') void dispatch(getCurrentUser())
  }, [dispatch, status])

  useEffect(() => {
    const handleUnauthorized = () => {
      dispatch(unauthorized())
      navigate('/login', { replace: true, state: { from: location.pathname + location.search } })
    }
    window.addEventListener('settleup:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('settleup:unauthorized', handleUnauthorized)
  }, [dispatch, navigate, location.pathname, location.search])

  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/home" element={<HomePage />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/:groupId" element={<GroupDetailPage />} />
        <Route path="/expenses" element={<Navigate to="/groups" replace />} />
        <Route path="/balances" element={<BalancesPage />} />
        <Route path="/settlements" element={<SettlementsPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/wallet/transactions" element={<TransactionsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<ProfilePage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
