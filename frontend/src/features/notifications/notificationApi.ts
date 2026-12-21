import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type { NotificationRecord } from './notificationTypes'

export const notificationApi = {
  getNotifications: () =>
    axiosInstance.get<ApiSuccessResponse<NotificationRecord[] | { content: NotificationRecord[] }>>('/notifications'),
  markRead: (notificationId: string) =>
    axiosInstance.patch<ApiSuccessResponse<unknown>>(`/notifications/${notificationId}/read`),
  markAllRead: () =>
    axiosInstance.patch<ApiSuccessResponse<unknown>>('/notifications/read-all'),
}
