import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '../../api/authApi'
import type { ApiError } from '../../types/api'
import type {
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  User,
} from '../../types/auth'
import { normalizeApiError } from '../../utils/apiError'
import { tokenStorage } from '../../utils/tokenStorage'

interface AuthState {
  user: User | null
  accessToken: string | null
  status: 'checking' | 'authenticated' | 'unauthenticated'
  loading: boolean
  error: ApiError | null
  successMessage: string | null
}

const initialToken = tokenStorage.get()

const initialState: AuthState = {
  user: null,
  accessToken: initialToken,
  status: initialToken ? 'checking' : 'unauthenticated',
  loading: false,
  error: null,
  successMessage: null,
}

export const registerUser = createAsyncThunk('auth/register', async (payload: RegisterRequest, { rejectWithValue }) => {
  try {
    const response = await authApi.register(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: LoginRequest & { rememberMe?: boolean }, { rejectWithValue }) => {
  try {
    const response = await authApi.login(payload)
    return { ...response.data, rememberMe: payload.rememberMe ?? true }
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
  },
)

export const getCurrentUser = createAsyncThunk('auth/getCurrentUser', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.getCurrentUser()
    return response.data.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const updateProfile = createAsyncThunk('auth/updateProfile', async (payload: UpdateProfileRequest, { rejectWithValue }) => {
  try {
    const response = await authApi.updateProfile(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

export const changePassword = createAsyncThunk('auth/changePassword', async (payload: ChangePasswordRequest, { rejectWithValue }) => {
  try {
    const response = await authApi.changePassword(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
    clearAuthSuccess(state) {
      state.successMessage = null
    },
    logout(state) {
      tokenStorage.clear()
      state.user = null
      state.accessToken = null
      state.status = 'unauthenticated'
      state.loading = false
      state.error = null
      state.successMessage = null
    },
    unauthorized(state) {
      tokenStorage.clear()
      state.user = null
      state.accessToken = null
      state.status = 'unauthenticated'
      state.loading = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        tokenStorage.set(action.payload.data.accessToken, action.payload.rememberMe)
        state.accessToken = action.payload.data.accessToken
        state.user = action.payload.data.user
        state.status = 'authenticated'
        state.loading = false
        state.successMessage = action.payload.message ?? 'Login successful'
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as ApiError
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.successMessage = action.payload.message ?? 'Registration successful'
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as ApiError
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
        state.loading = false
      })
      .addCase(getCurrentUser.rejected, (state) => {
        tokenStorage.clear()
        state.user = null
        state.accessToken = null
        state.status = 'unauthenticated'
        state.loading = false
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.data
        state.successMessage = action.payload.message ?? 'Profile updated successfully'
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as ApiError
      })
      .addCase(changePassword.pending, (state) => {
        state.loading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.loading = false
        state.successMessage = action.payload.message ?? 'Password changed successfully'
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as ApiError
      })
  },
})

export const { clearAuthError, clearAuthSuccess, logout, unauthorized } = authSlice.actions
export default authSlice.reducer
