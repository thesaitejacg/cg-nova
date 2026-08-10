import type { UserProfile } from '@/stores/auth-store'

export interface LoginPayload {
  email: string
  password?: string
  otp?: string
}

export interface LoginResponse {
  data: {
    access_token: string
    refresh_token: string
    token_type: string
    user: UserProfile
  }
  message: string
}

export interface RegisterPayload {
  email: string
  password?: string
}

export interface VerifyRegistrationPayload {
  email: string
  otp: string
}

export interface ResendVerificationPayload {
  email: string
}

export interface BasicResponse {
  message: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  reset_token: string
  new_password?: string // can be passed to reset the password
}

export interface VerifyOtpResponse {
  success: boolean
  data: {
    reset_token: string
  }
}
