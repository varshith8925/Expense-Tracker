export type NotificationRecord = Record<string, unknown> & {
  actionType?: string
  actionId?: string
  actionStatus?: string
}
