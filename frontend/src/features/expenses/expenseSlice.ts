import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { expenseApi, type ExpenseFilters } from './expenseApi'
import type { ExpenseDetail, ExpensePage, ExpenseRequest } from './expenseTypes'

interface ExpenseState {
  page: ExpensePage | null
  current: ExpenseDetail | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  detailStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationLoading: boolean
  error: ApiError | null
  successMessage: string | null
}

const initialState: ExpenseState = {
  page: null,
  current: null,
  status: 'idle',
  detailStatus: 'idle',
  mutationLoading: false,
  error: null,
  successMessage: null,
}

export const fetchExpenses = createAsyncThunk(
  'expenses/fetch',
  async ({ groupId, filters }: { groupId: string; filters: ExpenseFilters }, { rejectWithValue }) => {
    try {
      const response = await expenseApi.getAll(groupId, filters)
      return response.data.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const fetchExpense = createAsyncThunk('expenses/fetchOne', async (expenseId: string, { rejectWithValue }) => {
  try {
    const response = await expenseApi.getById(expenseId)
    return response.data.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const createExpense = createAsyncThunk(
  'expenses/create',
  async ({ groupId, payload }: { groupId: string; payload: ExpenseRequest }, { rejectWithValue }) => {
    try {
      const response = await expenseApi.create(groupId, payload)
      return response.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const updateExpense = createAsyncThunk(
  'expenses/update',
  async ({ expenseId, payload }: { expenseId: string; payload: ExpenseRequest }, { rejectWithValue }) => {
    try {
      const response = await expenseApi.update(expenseId, payload)
      return response.data
    } catch (error) {
      return rejectWithValue(normalizeApiError(error))
    }
  },
)

export const deleteExpense = createAsyncThunk('expenses/delete', async (expenseId: string, { rejectWithValue }) => {
  try {
    await expenseApi.remove(expenseId)
    return expenseId
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    clearExpenseFeedback(state) {
      state.error = null
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(fetchExpenses.fulfilled, (state, action) => { state.status = 'succeeded'; state.page = action.payload })
      .addCase(fetchExpenses.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as ApiError })
      .addCase(fetchExpense.pending, (state) => { state.detailStatus = 'loading'; state.error = null })
      .addCase(fetchExpense.fulfilled, (state, action) => { state.detailStatus = 'succeeded'; state.current = action.payload })
      .addCase(fetchExpense.rejected, (state, action) => { state.detailStatus = 'failed'; state.error = action.payload as ApiError })
      .addCase(createExpense.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(createExpense.fulfilled, (state, action) => { state.mutationLoading = false; state.successMessage = action.payload.message ?? 'Expense created successfully' })
      .addCase(createExpense.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(updateExpense.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(updateExpense.fulfilled, (state, action) => { state.mutationLoading = false; state.current = action.payload.data; state.successMessage = action.payload.message ?? 'Expense updated successfully' })
      .addCase(updateExpense.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
      .addCase(deleteExpense.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = 'Expense deleted successfully'
        state.current = null
        if (state.page) state.page.content = state.page.content.filter((expense) => expense.id !== action.payload)
      })
      .addCase(deleteExpense.rejected, (state, action) => { state.mutationLoading = false; state.error = action.payload as ApiError })
  },
})

export const { clearExpenseFeedback } = expenseSlice.actions
export default expenseSlice.reducer
