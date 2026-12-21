import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { dashboardApi } from '../../api/dashboardApi'
import type { ApiError } from '../../types/api'
import type { DashboardResponse } from '../../types/dashboard'
import { normalizeApiError } from '../../utils/apiError'

interface DashboardState {
  data: DashboardResponse | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  refreshing: boolean
  error: ApiError | null
}

const initialState: DashboardState = {
  data: null,
  status: 'idle',
  refreshing: false,
  error: null,
}

export const fetchDashboard = createAsyncThunk(
  'dashboard/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      const response = await dashboardApi.getDashboard()
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const refreshDashboard = createAsyncThunk(
  'dashboard/refresh',
  async (_: void, { rejectWithValue }) => {
    try {
      const response = await dashboardApi.getDashboard()
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as ApiError
      })
      .addCase(refreshDashboard.pending, (state) => {
        state.refreshing = true
        state.error = null
      })
      .addCase(refreshDashboard.fulfilled, (state, action) => {
        state.refreshing = false
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(refreshDashboard.rejected, (state, action) => {
        state.refreshing = false
        state.status = 'failed'
        state.error = action.payload as ApiError
      })
  },
})

export default dashboardSlice.reducer
