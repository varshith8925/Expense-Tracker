import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type {
  AddMemberRequest,
  CreateGroupRequest,
  GroupDetail,
  GroupInvitation,
  GroupMember,
  GroupSummary,
  UpdateGroupRequest,
} from './groupTypes'

export const groupApi = {
  getAll: () =>
    axiosInstance.get<ApiSuccessResponse<GroupSummary[]>>('/groups'),

  getById: (groupId: string) =>
    axiosInstance.get<ApiSuccessResponse<GroupDetail>>(`/groups/${groupId}`),

  create: (payload: CreateGroupRequest) =>
    axiosInstance.post<ApiSuccessResponse<GroupDetail>>('/groups', payload),

  update: (groupId: string, payload: UpdateGroupRequest) =>
    axiosInstance.put<ApiSuccessResponse<GroupDetail>>(`/groups/${groupId}`, payload),

  remove: (groupId: string) =>
    axiosInstance.delete(`/groups/${groupId}`),

  getMembers: (groupId: string) =>
    axiosInstance.get<ApiSuccessResponse<GroupMember[]>>(`/groups/${groupId}/members`),

  addMember: (groupId: string, payload: AddMemberRequest) =>
    axiosInstance.post<ApiSuccessResponse<GroupMember>>(`/groups/${groupId}/members`, payload),

  removeMember: (groupId: string, userId: string) =>
    axiosInstance.delete(`/groups/${groupId}/members/${userId}`),

  getInvitations: () =>
    axiosInstance.get<ApiSuccessResponse<GroupInvitation[]>>('/groups/invitations'),

  acceptInvitation: (invitationId: string) =>
    axiosInstance.post<ApiSuccessResponse<{ groupId?: string; groupName?: string } | null>>(`/groups/invitations/${invitationId}/accept`),

  declineInvitation: (invitationId: string) =>
    axiosInstance.post<ApiSuccessResponse<unknown>>(`/groups/invitations/${invitationId}/decline`),
}
