import type { GroupCategory, GroupRole } from '../../types/enums'

export interface GroupSummary {
  id: string
  name: string
  category: GroupCategory
  memberCount: number
  totalExpenses: string
  myBalance: string
}

export interface GroupDetail {
  id: string
  name: string
  description: string
  category: GroupCategory
  createdBy: string
  members: GroupMember[]
  totalExpenses: string
  createdAt: string
}

export interface GroupMember {
  userId: string
  fullName: string
  email: string
  role: GroupRole
  netBalance?: string
  balanceStatus?: 'OWES' | 'GETS_BACK' | 'SETTLED'
}

export interface GroupInvitation {
  id: string
  groupId: string
  groupName: string
  invitedBy: string
  status: string
}

export interface CreateGroupRequest {
  name: string
  description: string
  category: GroupCategory
}

export interface UpdateGroupRequest {
  name: string
  description: string
  category: GroupCategory
}

export interface AddMemberRequest {
  email: string
}
