import type { NotificationRecord } from './notificationTypes'

export function getNotificationId(notification: NotificationRecord): string | null {
  const id = notification.id ?? notification.notificationId
  return typeof id === 'string' ? id : null
}

export function getNotificationTitle(notification: NotificationRecord): string {
  if (typeof notification.title === 'string') return notification.title
  if (typeof notification.type === 'string') return notification.type
  return 'Notification'
}

export function getNotificationMessage(notification: NotificationRecord): string | null {
  if (typeof notification.message === 'string') return notification.message
  if (typeof notification.description === 'string') return notification.description
  return null
}

export function getNotificationDate(notification: NotificationRecord): string | null {
  if (typeof notification.createdAt === 'string') return notification.createdAt
  if (typeof notification.timestamp === 'string') return notification.timestamp
  return null
}

export function isNotificationUnread(notification: NotificationRecord): boolean {
  if (typeof notification.isRead === 'boolean') return !notification.isRead
  if (typeof notification.read === 'boolean') return !notification.read
  return false
}

export function getInvitationStatus(notification: NotificationRecord): 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED' | null {
  if (notification.actionType === 'GROUP_INVITATION_ACCEPTED') return 'ACCEPTED'
  if (notification.actionType === 'GROUP_INVITATION_DECLINED') return 'DECLINED'
  if (notification.actionType === 'GROUP_INVITATION') {
    if (notification.actionStatus === 'ACCEPTED') return 'ACCEPTED'
    if (notification.actionStatus === 'DECLINED') return 'DECLINED'
    if (notification.actionStatus === 'EXPIRED') return 'EXPIRED'
    return 'PENDING'
  }
  return null
}
