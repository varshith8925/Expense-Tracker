import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { AppShell } from '../../../layouts/AppShell'
import { groupApi } from '../../groups/groupApi'
import { fetchGroups, fetchInvitations } from '../../groups/groupSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, Toast } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import {
  clearNotificationFeedback,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  setNotificationError,
  setNotificationSuccess,
} from '../notificationSlice'
import {
  getInvitationStatus,
  getNotificationDate,
  getNotificationId,
  getNotificationMessage,
  getNotificationTitle,
  isNotificationUnread,
} from '../notificationUtils'
import { normalizeApiError } from '../../../utils/apiError'

export function NotificationsPage() {
  const dispatch = useAppDispatch()
  const { notifications, status, mutationLoading, error, successMessage } = useAppSelector((state) => state.notifications)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  useEffect(() => {
    void dispatch(fetchNotifications())
  }, [dispatch])

  const unreadCount = notifications.filter(isNotificationUnread).length

  const handleAccept = async (notificationId: string | null, invitationId: string) => {
    setActionLoadingId(invitationId)
    dispatch(clearNotificationFeedback())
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
    dispatch(clearNotificationFeedback())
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
    <AppShell title="Notifications">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-500">Activity</p>
          <h2 className="mt-1 text-2xl font-extrabold">Notifications</h2>
        </div>
        <Button
          variant="secondary"
          icon={<CheckCheck className="h-4 w-4" />}
          disabled={mutationLoading || unreadCount === 0}
          onClick={() => void dispatch(markAllNotificationsRead())}
        >
          Mark all as read
        </Button>
      </div>
      {error && <div className="mb-4"><Alert tone="danger" title="Notification action failed">{error.message}</Alert></div>}
      {successMessage && (
        <Toast title="Success" message={successMessage} onClose={() => dispatch(clearNotificationFeedback())} />
      )}
      <Card>
        {status === 'loading' ? (
          <div className="p-5 space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-16 w-full" />)}</div>
        ) : notifications.length === 0 ? (
          <EmptyState icon={<Bell className="h-5 w-5" />} title="No notifications" description="No notifications were returned by the backend." />
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {notifications.map((notification, index) => {
              const id = getNotificationId(notification)
              const unread = isNotificationUnread(notification)
              const date = getNotificationDate(notification)
              const message = getNotificationMessage(notification)
              const inviteStatus = getInvitationStatus(notification)
              const inviteId = typeof notification.actionId === 'string' ? notification.actionId : null
              return (
                <div key={id ?? index} className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start ${unread ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''}`}>
                  <span className={`mt-1 hidden h-2.5 w-2.5 shrink-0 rounded-full sm:block ${unread ? 'bg-[#233451]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{getNotificationTitle(notification)}</p>
                      {unread && <Badge tone="info">Unread</Badge>}
                      {inviteStatus === 'ACCEPTED' && <Badge tone="success">Accepted</Badge>}
                      {inviteStatus === 'DECLINED' && <Badge tone="neutral">Declined</Badge>}
                      {inviteStatus === 'EXPIRED' && <Badge tone="warning">Unavailable</Badge>}
                    </div>
                    {message && <p className="mt-1 text-sm text-slate-500">{message}</p>}
                    {date && <p className="mt-2 text-xs text-slate-400">{date}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {inviteStatus === 'PENDING' && inviteId && (
                      <>
                        <Button
                          size="sm"
                          isLoading={actionLoadingId === inviteId}
                          disabled={actionLoadingId !== null}
                          onClick={() => void handleAccept(id, inviteId)}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={actionLoadingId !== null}
                          onClick={() => void handleDecline(id, inviteId)}
                        >
                          Decline
                        </Button>
                      </>
                    )}
                    {id && unread && inviteStatus !== 'PENDING' && (
                      <Button size="sm" variant="ghost" disabled={mutationLoading} onClick={() => void dispatch(markNotificationRead(id))}>
                        Mark read
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </AppShell>
  )
}
