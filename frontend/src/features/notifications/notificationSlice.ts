import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { notificationApi } from './notificationApi'
import type { NotificationRecord } from './notificationTypes'

interface NotificationState {
  notifications: NotificationRecord[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationLoading: boolean
  error: ApiError | null
  successMessage: string | null
}

const initialState: NotificationState = {
  notifications: [],
  status: 'idle',
  mutationLoading: false,
  error: null,
  successMessage: null,
}

export const fetchNotifications = createAsyncThunk(
  'notifications/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      const response = await notificationApi.getNotifications()
      const data = response.data.data
      return Array.isArray(data) ? data : data.content
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await notificationApi.markRead(notificationId)
      return notificationId
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAllRead',
  async (_: void, { rejectWithValue }) => {
    try {
      await notificationApi.markAllRead()
      return true
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearNotificationFeedback(state) {
      state.error = null
      state.successMessage = null
    },
    setNotificationSuccess(state, action: { payload: string }) {
      state.successMessage = action.payload
    },
    setNotificationError(state, action: { payload: ApiError }) {
      state.error = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchNotifications.fulfilled, (state, action) => { state.status = 'succeeded'; state.notifications = action.payload })
      .addCase(fetchNotifications.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(markNotificationRead.pending, (state) => { state.mutationLoading = true })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.notifications = state.notifications.map((notification) => {
          const id = notification.id ?? notification.notificationId
          return String(id) === action.payload
            ? { ...notification, isRead: true, read: true }
            : notification
        })
      })
      .addCase(markNotificationRead.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(markAllNotificationsRead.pending, (state) => { state.mutationLoading = true })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.mutationLoading = false
        state.notifications = state.notifications.map((notification) => ({ ...notification, isRead: true, read: true }))
      })
      .addCase(markAllNotificationsRead.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
  },
})

export const { clearNotificationFeedback, setNotificationSuccess, setNotificationError } = notificationSlice.actions
export default notificationSlice.reducer
