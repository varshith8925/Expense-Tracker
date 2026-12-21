import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type { Settlement, SettlementPage, SettlementRequest } from './settlementTypes'

export const settlementApi = {
  create: (groupId: string, payload: SettlementRequest) =>
    axiosInstance.post<ApiSuccessResponse<Settlement>>(`/groups/${groupId}/settlements`, payload),
  getGroupSettlements: (groupId: string) =>
    axiosInstance.get<ApiSuccessResponse<Settlement[] | SettlementPage>>(`/groups/${groupId}/settlements`),
  getById: (settlementId: string) =>
    axiosInstance.get<ApiSuccessResponse<Settlement>>(`/settlements/${settlementId}`),
  remove: (settlementId: string) =>
    axiosInstance.delete(`/settlements/${settlementId}`),
  getMySettlements: (page = 0, size = 10) =>
    axiosInstance.get<ApiSuccessResponse<SettlementPage>>('/settlements/my', { params: { page, size } }),
}
