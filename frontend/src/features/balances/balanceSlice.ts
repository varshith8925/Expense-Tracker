import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { balanceApi } from './balanceApi'
import type { GroupBalances, SimplifiedDebts } from './balanceTypes'

interface BalanceState {
  balances: GroupBalances | null
  debts: SimplifiedDebts | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: ApiError | null
}

const initialState: BalanceState = { balances: null, debts: null, status: 'idle', error: null }

export const fetchGroupBalances = createAsyncThunk(
  'balances/fetch',
  async (groupId: string, { rejectWithValue }) => {
    try {
      const [balancesResponse, debtsResponse] = await Promise.all([
        balanceApi.getGroupBalances(groupId),
        balanceApi.getSimplifiedDebts(groupId),
      ])
      return {
        balances: balancesResponse.data.data,
        debts: debtsResponse.data.data,
      }
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

const balanceSlice = createSlice({
  name: 'balances',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroupBalances.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchGroupBalances.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.balances = action.payload.balances
        state.debts = action.payload.debts
      })
      .addCase(fetchGroupBalances.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as ApiError
      })
  },
})

export default balanceSlice.reducer
