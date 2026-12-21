import axios from 'axios'
import type { AxiosError } from 'axios'
import type { ApiErrorResponse } from '../types/api'
import { normalizeApiError } from '../utils/apiError'
import { tokenStorage } from '../utils/tokenStorage'

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080/api/v1'

export const axiosInstance = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const requestUrl = error.config?.url ?? ''
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')
    const isPinCheck = requestUrl.includes('/wallets/transfer') || requestUrl.includes('/wallets/pin')

    if (error.response?.status === 401 && !isAuthAttempt && !isPinCheck) {
      tokenStorage.clear()
      window.dispatchEvent(new CustomEvent('settleup:unauthorized'))
    }
    if (error.response?.status === 403) {
      window.dispatchEvent(new CustomEvent('settleup:forbidden'))
    }

    return Promise.reject(normalizeApiError(error))
  },
)

export default axiosInstance
