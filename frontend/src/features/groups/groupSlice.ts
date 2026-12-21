import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../../types/api'
import { normalizeApiError } from '../../utils/apiError'
import { groupApi } from './groupApi'
import type {
  AddMemberRequest,
  CreateGroupRequest,
  GroupDetail,
  GroupInvitation,
  GroupMember,
  GroupSummary,
  UpdateGroupRequest,
} from './groupTypes'

interface GroupState {
  list: GroupSummary[]
  invitations: GroupInvitation[]
  current: GroupDetail | null
  members: GroupMember[]
  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  detailStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationLoading: boolean
  invitationLoadingId: string | null
  error: ApiError | null
  successMessage: string | null
}

const initialState: GroupState = {
  list: [],
  invitations: [],
  current: null,
  members: [],
  listStatus: 'idle',
  detailStatus: 'idle',
  mutationLoading: false,
  invitationLoadingId: null,
  error: null,
  successMessage: null,
}

const reject = (error: unknown) => normalizeApiError(error)

export const fetchGroups = createAsyncThunk('groups/fetchAll', async (_: void, { rejectWithValue }) => {
  try {
    const response = await groupApi.getAll()
    return response.data.data
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const fetchInvitations = createAsyncThunk('groups/fetchInvitations', async (_: void, { rejectWithValue }) => {
  try {
    const response = await groupApi.getInvitations()
    return response.data.data
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const acceptGroupInvitation = createAsyncThunk('groups/acceptInvitation', async (invitationId: string, { rejectWithValue }) => {
  try {
    const response = await groupApi.acceptInvitation(invitationId)
    return { invitationId, message: response.data.message ?? 'Group invitation accepted', data: response.data.data }
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const declineGroupInvitation = createAsyncThunk('groups/declineInvitation', async (invitationId: string, { rejectWithValue }) => {
  try {
    const response = await groupApi.declineInvitation(invitationId)
    return { invitationId, message: response.data.message ?? 'Group invitation declined' }
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const fetchGroup = createAsyncThunk('groups/fetchOne', async (groupId: string, { rejectWithValue }) => {
  try {
    const response = await groupApi.getById(groupId)
    return response.data.data
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const createGroup = createAsyncThunk('groups/create', async (payload: CreateGroupRequest, { rejectWithValue }) => {
  try {
    const response = await groupApi.create(payload)
    return response.data
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const updateGroup = createAsyncThunk(
  'groups/update',
  async ({ groupId, payload }: { groupId: string; payload: UpdateGroupRequest }, { rejectWithValue }) => {
    try {
      const response = await groupApi.update(groupId, payload)
      return response.data
    } catch (error) {
      return rejectWithValue(reject(error))
    }
  },
)

export const deleteGroup = createAsyncThunk('groups/delete', async (groupId: string, { rejectWithValue }) => {
  try {
    await groupApi.remove(groupId)
    return groupId
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const fetchGroupMembers = createAsyncThunk('groups/fetchMembers', async (groupId: string, { rejectWithValue }) => {
  try {
    const response = await groupApi.getMembers(groupId)
    return response.data.data
  } catch (error) {
    return rejectWithValue(reject(error))
  }
})

export const addGroupMember = createAsyncThunk(
  'groups/addMember',
  async ({ groupId, payload }: { groupId: string; payload: AddMemberRequest }, { rejectWithValue }) => {
    try {
      const response = await groupApi.addMember(groupId, payload)
      return response.data
    } catch (error) {
      return rejectWithValue(reject(error))
    }
  },
)

export const removeGroupMember = createAsyncThunk(
  'groups/removeMember',
  async ({ groupId, userId }: { groupId: string; userId: string }, { rejectWithValue }) => {
    try {
      await groupApi.removeMember(groupId, userId)
      return userId
    } catch (error) {
      return rejectWithValue(reject(error))
    }
  },
)

const groupSlice = createSlice({
  name: 'groups',
  initialState,
  reducers: {
    clearGroupFeedback(state) {
      state.error = null
      state.successMessage = null
    },
    clearGroupDetail(state) {
      state.current = null
      state.members = []
      state.detailStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.pending, (state) => {
        if (state.list.length === 0) state.listStatus = 'loading'
        state.error = null
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.listStatus = 'succeeded'
        state.list = action.payload
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.listStatus = 'failed'
        state.error = action.payload as ApiError
      })
      .addCase(fetchInvitations.fulfilled, (state, action) => {
        state.invitations = action.payload
      })
      .addCase(fetchInvitations.rejected, (state, action) => {
        state.error = action.payload as ApiError
      })
      .addCase(acceptGroupInvitation.pending, (state, action) => {
        state.invitationLoadingId = action.meta.arg
        state.error = null
      })
      .addCase(acceptGroupInvitation.fulfilled, (state, action) => {
        state.invitationLoadingId = null
        state.invitations = state.invitations.filter((inv) => inv.id !== action.payload.invitationId)
        state.successMessage = action.payload.message
      })
      .addCase(acceptGroupInvitation.rejected, (state, action) => {
        state.invitationLoadingId = null
        state.error = action.payload as ApiError
      })
      .addCase(declineGroupInvitation.pending, (state, action) => {
        state.invitationLoadingId = action.meta.arg
        state.error = null
      })
      .addCase(declineGroupInvitation.fulfilled, (state, action) => {
        state.invitationLoadingId = null
        state.invitations = state.invitations.filter((inv) => inv.id !== action.payload.invitationId)
        state.successMessage = action.payload.message
      })
      .addCase(declineGroupInvitation.rejected, (state, action) => {
        state.invitationLoadingId = null
        state.error = action.payload as ApiError
      })
      .addCase(fetchGroup.pending, (state) => {
        state.detailStatus = 'loading'
        state.error = null
      })
      .addCase(fetchGroup.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded'
        state.current = action.payload
        state.members = action.payload.members
      })
      .addCase(fetchGroup.rejected, (state, action) => {
        state.detailStatus = 'failed'
        state.error = action.payload as ApiError
      })
      .addCase(createGroup.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = action.payload.message ?? 'Group created successfully'
      })
      .addCase(createGroup.rejected, (state, action) => {
        state.mutationLoading = false
        state.error = action.payload as ApiError
      })
      .addCase(updateGroup.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(updateGroup.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.current = action.payload.data
        state.successMessage = action.payload.message ?? 'Group updated successfully'
      })
      .addCase(updateGroup.rejected, (state, action) => {
        state.mutationLoading = false
        state.error = action.payload as ApiError
      })
      .addCase(deleteGroup.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(deleteGroup.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.list = state.list.filter((group) => group.id !== action.payload)
        state.current = null
        state.members = []
        state.successMessage = 'Group deleted successfully'
      })
      .addCase(deleteGroup.rejected, (state, action) => {
        state.mutationLoading = false
        state.error = action.payload as ApiError
      })
      .addCase(fetchGroupMembers.fulfilled, (state, action) => { state.members = action.payload })
      .addCase(fetchGroupMembers.rejected, (state, action) => { state.error = action.payload as ApiError })
      .addCase(addGroupMember.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(addGroupMember.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.successMessage = action.payload.message ?? 'Invitation sent successfully'
      })
      .addCase(addGroupMember.rejected, (state, action) => {
        state.mutationLoading = false
        state.error = action.payload as ApiError
      })
      .addCase(removeGroupMember.pending, (state) => { state.mutationLoading = true; state.error = null })
      .addCase(removeGroupMember.fulfilled, (state, action) => {
        state.mutationLoading = false
        state.members = state.members.filter((member) => member.userId !== action.payload)
        state.successMessage = 'Member removed successfully'
      })
      .addCase(removeGroupMember.rejected, (state, action) => {
        state.mutationLoading = false
        state.error = action.payload as ApiError
      })
  },
})

export const { clearGroupFeedback, clearGroupDetail } = groupSlice.actions
export default groupSlice.reducer
