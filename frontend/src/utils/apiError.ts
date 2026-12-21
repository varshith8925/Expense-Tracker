import axios from 'axios'
import type { ApiError, ApiErrorResponse } from '../types/api'

export function normalizeApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
      fieldErrors: [],
    }
  }

  const response = error.response?.data
  return {
    status: error.response?.status,
    message: response?.message || error.message || 'Unable to complete the request',
    fieldErrors: response?.errors ?? [],
    response,
  }
}
