export interface User {
  id: string
  fullName: string
  email: string
  role?: 'USER' | 'ADMIN'
  createdAt?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginData {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface UpdateProfileRequest {
  fullName: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}
