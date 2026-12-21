export interface ApiSuccessResponse<T = unknown> {
  success: true
  message?: string
  data: T
}

export interface ApiValidationError {
  field: string
  message: string
}

export interface ApiErrorResponse {
  success: false
  message: string
  errors?: ApiValidationError[]
  timestamp?: string
}

export interface ApiError {
  status?: number
  message: string
  fieldErrors: ApiValidationError[]
  response?: ApiErrorResponse
}

export interface PaginatedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
