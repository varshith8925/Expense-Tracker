import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { walletApi } from './walletApi'
import type {
  ChangePinRequest,
  SetPinRequest,
  TransferRequest,
  TransferResult,
  Wallet,
  WalletTransaction,
  WalletTransactionPage,
} from './walletTypes'

interface WalletState {
  wallet: Wallet | null
  transactions: WalletTransactionPage | null
  currentTransaction: WalletTransaction | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationLoading: boolean
  error: ApiError | null
  successMessage: string | null
  transferResult: TransferResult | null
}

const initialState: WalletState = {
  wallet: null,
  transactions: null,
  currentTransaction: null,
  status: 'idle',
  mutationLoading: false,
  error: null,
  successMessage: null,
  transferResult: null,
}

export const fetchWallet = createAsyncThunk('wallet/fetch', async (_: void, { rejectWithValue }) => {
  try {
    const response = await walletApi.getWallet()
    return response.data.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const setTransactionPin = createAsyncThunk('wallet/setPin', async (payload: SetPinRequest, { rejectWithValue }) => {
  try {
    const response = await walletApi.setPin(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const changeTransactionPin = createAsyncThunk('wallet/changePin', async (payload: ChangePinRequest, { rejectWithValue }) => {
  try {
    const response = await walletApi.changePin(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const transferWalletMoney = createAsyncThunk(
  'wallet/transfer',
  async (payload: TransferRequest, { rejectWithValue }) => {
    try {
      const response = await walletApi.transfer(payload)
      return response.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const fetchWalletTransactions = createAsyncThunk(
  'wallet/transactions',
  async ({ page, size, type, status }: { page: number; size: number; type?: string; status?: string }, { rejectWithValue }) => {
    try {
      const response = await walletApi.getTransactions(page, size, type, status)
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const fetchWalletTransaction = createAsyncThunk(
  'wallet/transaction',
  async (transactionId: string, { rejectWithValue }) => {
    try {
      const response = await walletApi.getTransaction(transactionId)
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const addDemoWalletCredits = createAsyncThunk(
  'wallet/addDemoCredits',
  async ({ userId, amount, reason }: { userId: string; amount: string; reason: string }, { rejectWithValue }) => {
    try {
      const response = await walletApi.addDemoCredits(userId, amount, reason)
      return response.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearWalletFeedback(state) {
      state.error = null
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWallet.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchWallet.fulfilled, (state, action) => { state.status = 'succeeded'; state.wallet = action.payload })
      .addCase(fetchWallet.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(setTransactionPin.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(setTransactionPin.fulfilled, (state, action) => { state.mutationLoading = false; state.successMessage = action.payload.message ?? 'Transaction PIN created successfully' })
      .addCase(setTransactionPin.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(changeTransactionPin.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(changeTransactionPin.fulfilled, (state, action) => { state.mutationLoading = false; state.successMessage = action.payload.message ?? 'Transaction PIN changed successfully' })
      .addCase(changeTransactionPin.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(transferWalletMoney.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(transferWalletMoney.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.transferResult = action.payload.data
        state.successMessage = action.payload.message ?? 'Money transferred successfully'
      })
      .addCase(transferWalletMoney.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(fetchWalletTransactions.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchWalletTransactions.fulfilled, (state, action) => { state.status = 'succeeded'; state.transactions = action.payload })
      .addCase(fetchWalletTransactions.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(fetchWalletTransaction.fulfilled, (state, action) => { state.currentTransaction = action.payload })
      .addCase(fetchWalletTransaction.rejected, (state, action) => { state.error = action.payload as ApiError })
      .addCase(addDemoWalletCredits.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(addDemoWalletCredits.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = action.payload.message ?? 'Demo credits added successfully'
      })
      .addCase(addDemoWalletCredits.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
  },
})

export const { clearWalletFeedback } = walletSlice.actions
export default walletSlice.reducer
