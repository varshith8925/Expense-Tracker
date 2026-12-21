import { Bell, Menu, UserRound, Settings, LogOut } from 'lucide-react'
import { Avatar, Badge, Dropdown } from '../components/ui'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { logout } from '../features/auth/authSlice'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  setNotificationError,
  setNotificationSuccess,
} from '../features/notifications/notificationSlice'
import {
  getInvitationStatus,
  getNotificationId,
  getNotificationTitle,
  isNotificationUnread,
} from '../features/notifications/notificationUtils'
import { ThemeToggle } from '../components/ThemeToggle'
import { groupApi } from '../features/groups/groupApi'
import { fetchGroups, fetchInvitations } from '../features/groups/groupSlice'
import { fetchDashboard } from '../features/dashboard/dashboardSlice'
import { normalizeApiError } from '../utils/apiError'

export function Navbar({
  title,
  onMenu,
}: {
  title: string
  onMenu: () => void
}) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const notifications = useAppSelector((state) => state.notifications.notifications)
  const notificationStatus = useAppSelector((state) => state.notifications.status)
  const unreadCount = notifications.filter(isNotificationUnread).length
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  useEffect(() => {
    if (notificationStatus === 'idle') void dispatch(fetchNotifications())
  }, [dispatch, notificationStatus])

  const handleAccept = async (notificationId: string | null, invitationId: string) => {
    setActionLoadingId(invitationId)
    try {
      const response = await groupApi.acceptInvitation(invitationId)
      if (notificationId) void dispatch(markNotificationRead(notificationId))
      dispatch(setNotificationSuccess(response.data.message ?? 'Group invitation accepted'))
      void dispatch(fetchNotifications())
      void dispatch(fetchGroups())
      void dispatch(fetchInvitations())
      void dispatch(fetchDashboard())
    } catch (err) {
      dispatch(setNotificationError(normalizeApiError(err)))
      void dispatch(fetchNotifications())
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDecline = async (notificationId: string | null, invitationId: string) => {
    setActionLoadingId(invitationId)
    try {
      const response = await groupApi.declineInvitation(invitationId)
      if (notificationId) void dispatch(markNotificationRead(notificationId))
      dispatch(setNotificationSuccess(response.data.message ?? 'Group invitation declined'))
      void dispatch(fetchNotifications())
      void dispatch(fetchInvitations())
    } catch (err) {
      dispatch(setNotificationError(normalizeApiError(err)))
      void dispatch(fetchNotifications())
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-[72px] items-center border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-8">
      <button type="button" className="mr-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </button>
      <h1 className="mr-auto text-lg font-bold text-slate-950 dark:text-white md:text-xl">{title}</h1>

      <div className="ml-3 flex items-center gap-1.5 md:ml-5">
        <div className="hidden sm:block"><ThemeToggle /></div>
        <Dropdown
          trigger={
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#202d25]" aria-label="Notifications">
              <Bell className="h-[19px] w-[19px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d84c4c] px-1 text-[9px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </span>
          }
        >
          <div className="w-80 max-w-[calc(100vw-2rem)] text-slate-700 dark:text-slate-200">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Notifications</p>
              {unreadCount > 0 && (
                <button type="button" className="text-xs font-semibold text-[#233451] dark:text-[#80b79a]" onClick={() => void dispatch(markAllNotificationsRead())}>
                  Mark all read
                </button>
              )}
            </div>
            {notifications.slice(0, 5).map((notification, index) => {
              const id = getNotificationId(notification)
              const unread = isNotificationUnread(notification)
              const inviteStatus = getInvitationStatus(notification)
              const inviteId = typeof notification.actionId === 'string' ? notification.actionId : null
              return (
                <div key={id ?? index} className="rounded-lg px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-[#202d25]">
                  <div className="flex items-start gap-2">
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${unread ? 'bg-[#233451] dark:bg-[#80b79a]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    <p className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-200">{getNotificationTitle(notification)}</p>
                    {inviteStatus === 'ACCEPTED' && <Badge tone="success">Accepted</Badge>}
                    {inviteStatus === 'DECLINED' && <Badge tone="neutral">Declined</Badge>}
                    {id && unread && inviteStatus !== 'PENDING' && (
                      <button type="button" className="text-xs font-semibold text-[#233451] dark:text-[#80b79a]" onClick={() => void dispatch(markNotificationRead(id))}>
                        Read
                      </button>
                    )}
                  </div>
                  {inviteStatus === 'PENDING' && inviteId && (
                    <div className="mt-2 flex gap-2 pl-4">
                      <button
                        type="button"
                        disabled={actionLoadingId !== null}
                        className="rounded-md bg-[#174c3c] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                        onClick={() => void handleAccept(id, inviteId)}
                      >
                        {actionLoadingId === inviteId ? 'Accepting...' : 'Accept'}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoadingId !== null}
                        className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                        onClick={() => void handleDecline(id, inviteId)}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
            {notifications.length === 0 && <p className="px-3 py-4 text-sm text-slate-500">No notifications yet.</p>}
            <button type="button" className="mt-1 w-full border-t border-[var(--border)] px-3 py-2.5 text-center text-sm font-bold text-[#233451] dark:text-[#80b79a]" onClick={() => navigate('/notifications')}>
              View all notifications
            </button>
          </div>
        </Dropdown>

        <Dropdown
          trigger={
            <span className="ml-1 flex items-center gap-2 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-[#202d25]">
              <Avatar name={user?.fullName ?? 'SettleUp User'} size="sm" />
              <span className="hidden text-left xl:block">
                <span className="block text-sm font-bold leading-4 text-slate-800 dark:text-slate-100">{user?.fullName ?? 'SettleUp User'}</span>
                <span className="block text-xs text-slate-400">{user?.email ?? 'Signed-in area'}</span>
              </span>
            </span>
          }
        >
          <button type="button" onClick={() => navigate('/profile')} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#202d25]">
            <UserRound className="h-4 w-4" /> Profile
          </button>
          <button type="button" onClick={() => navigate('/settings')} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#202d25]">
            <Settings className="h-4 w-4" /> Settings
          </button>
          <div className="my-1 border-t border-[var(--border)]" />
          <button type="button" onClick={() => { dispatch(logout()); navigate('/login', { replace: true }) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 dark:text-slate-200 dark:hover:bg-red-950/30 dark:hover:text-red-400">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </Dropdown>
      </div>
    </header>
  )
}
