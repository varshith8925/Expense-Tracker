import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type { ExpenseDetail, ExpensePage, ExpenseRequest } from './expenseTypes'

export interface ExpenseFilters {
  page: number
  size: number
  sortBy: 'expenseDate' | 'title' | 'totalAmount'
  direction: 'ASC' | 'DESC'
  category?: string
}

export const expenseApi = {
  create: (groupId: string, payload: ExpenseRequest) =>
    axiosInstance.post<ApiSuccessResponse<ExpenseDetail>>(`/groups/${groupId}/expenses`, payload),

  getAll: (groupId: string, filters: ExpenseFilters) =>
    axiosInstance.get<ApiSuccessResponse<ExpensePage>>(`/groups/${groupId}/expenses`, {
      params: {
        page: filters.page,
        size: filters.size,
        sortBy: filters.sortBy,
        direction: filters.direction,
        ...(filters.category ? { category: filters.category } : {}),
      },
    }),

  getById: (expenseId: string) =>
    axiosInstance.get<ApiSuccessResponse<ExpenseDetail>>(`/expenses/${expenseId}`),

  update: (expenseId: string, payload: ExpenseRequest) =>
    axiosInstance.put<ApiSuccessResponse<ExpenseDetail>>(`/expenses/${expenseId}`, payload),

  remove: (expenseId: string) =>
    axiosInstance.delete(`/expenses/${expenseId}`),
}
