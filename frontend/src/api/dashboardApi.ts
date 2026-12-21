import axiosInstance from './axiosInstance'
import type { ApiSuccessResponse } from '../types/api'
import type { DashboardResponse } from '../types/dashboard'

export const dashboardApi = {
  getDashboard: () =>
    axiosInstance.get<ApiSuccessResponse<DashboardResponse>>('/dashboard'),
}
