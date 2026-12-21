import axiosInstance from './axiosInstance'
import type { ApiSuccessResponse } from '../types/api'
import type {
  ChangePasswordRequest,
  LoginData,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  User,
} from '../types/auth'

export const authApi = {
  register: (payload: RegisterRequest) =>
    axiosInstance.post<ApiSuccessResponse<User>>('/auth/register', payload),

  login: (payload: LoginRequest) =>
    axiosInstance.post<ApiSuccessResponse<LoginData>>('/auth/login', payload),

  getCurrentUser: () =>
    axiosInstance.get<ApiSuccessResponse<User>>('/auth/me'),

  updateProfile: (payload: UpdateProfileRequest) =>
    axiosInstance.patch<ApiSuccessResponse<User>>('/auth/me', payload),

  changePassword: (payload: ChangePasswordRequest) =>
    axiosInstance.patch<ApiSuccessResponse<unknown>>('/auth/change-password', payload),
}
