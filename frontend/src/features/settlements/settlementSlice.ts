import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { settlementApi } from './settlementApi'
import type { Settlement, SettlementPage, SettlementRequest } from './settlementTypes'

interface SettlementState {
  groupSettlements: Settlement[]
  myPage: SettlementPage | null
  current: Settlement | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationLoading: boolean
  error: ApiError | null
  successMessage: string | null
}

const initialState: SettlementState = {
  groupSettlements: [],
  myPage: null,
  current: null,
  status: 'idle',
  mutationLoading: false,
  error: null,
  successMessage: null,
}

export const fetchGroupSettlements = createAsyncThunk('settlements/group', async (groupId: string, { rejectWithValue }) => {
  try {
    const response = await settlementApi.getGroupSettlements(groupId)
    const data = response.data.data
    return Array.isArray(data) ? data : data.content
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const fetchMySettlements = createAsyncThunk(
  'settlements/my',
  async ({ page, size }: { page: number; size: number }, { rejectWithValue }) => {
    try {
      const response = await settlementApi.getMySettlements(page, size)
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const fetchSettlement = createAsyncThunk('settlements/detail', async (settlementId: string, { rejectWithValue }) => {
  try {
    const response = await settlementApi.getById(settlementId)
    return response.data.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const createSettlement = createAsyncThunk(
  'settlements/create',
  async ({ groupId, payload }: { groupId: string; payload: SettlementRequest }, { rejectWithValue }) => {
    try {
      const response = await settlementApi.create(groupId, payload)
      return response.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const deleteSettlement = createAsyncThunk(
  'settlements/delete',
  async (settlementId: string, { rejectWithValue }) => {
    try {
      await settlementApi.remove(settlementId)
      return settlementId
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

const settlementSlice = createSlice({
  name: 'settlements',
  initialState,
  reducers: {
    clearSettlementFeedback(state) {
      state.error = null
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroupSettlements.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchGroupSettlements.fulfilled, (state, action) => { state.status = 'succeeded'; state.groupSettlements = action.payload })
      .addCase(fetchGroupSettlements.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(fetchMySettlements.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchMySettlements.fulfilled, (state, action) => { state.status = 'succeeded'; state.myPage = action.payload })
      .addCase(fetchMySettlements.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(fetchSettlement.fulfilled, (state, action) => { state.current = action.payload })
      .addCase(fetchSettlement.rejected, (state, action) => { state.error = action.payload as ApiError })
      .addCase(createSettlement.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(createSettlement.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = action.payload.message ?? 'Settlement recorded successfully'
        state.groupSettlements.unshift(action.payload.data)
      })
      .addCase(createSettlement.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(deleteSettlement.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(deleteSettlement.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = 'Settlement deleted successfully'
        state.groupSettlements = state.groupSettlements.filter((s) => s.id !== action.payload)
        if (state.myPage) {
          state.myPage.content = state.myPage.content.filter((s) => s.id !== action.payload)
        }
      })
      .addCase(deleteSettlement.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
  },
})

export const { clearSettlementFeedback } = settlementSlice.actions
export default settlementSlice.reducer
