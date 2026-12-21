import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type { GroupBalances, SimplifiedDebts } from './balanceTypes'

export const balanceApi = {
  getGroupBalances: (groupId: string) =>
    axiosInstance.get<ApiSuccessResponse<GroupBalances>>(`/groups/${groupId}/balances`),
  getSimplifiedDebts: (groupId: string) =>
    axiosInstance.get<ApiSuccessResponse<SimplifiedDebts>>(`/groups/${groupId}/simplified-debts`),
}
