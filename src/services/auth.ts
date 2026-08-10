import { api } from './api'

import type { BasicResponse, LoginPayload, LoginResponse, RegisterPayload, ResendVerificationPayload, VerifyRegistrationPayload } from '@/types/auth'

export async function loginRequest(credentials: LoginPayload): Promise<LoginResponse> {
  const resData = await api.post<LoginResponse>('/api/auth/login', credentials)

  if (!resData.data?.access_token) {
    throw new Error(resData.message || 'Login failed')
  }

  return resData
}

export async function registerRequest(payload: RegisterPayload): Promise<BasicResponse> {
  return await api.post<BasicResponse>('/api/auth/register', payload)
}

export async function verifyRegistrationRequest(payload: VerifyRegistrationPayload): Promise<BasicResponse> {
  return await api.post<BasicResponse>('/api/auth/verify-registration', payload)
}

export async function resendVerificationRequest(payload: ResendVerificationPayload): Promise<BasicResponse> {
  return await api.post<BasicResponse>('/api/auth/resend-verification', payload)
}

export async function forgotPasswordRequest(payload: { email: string }): Promise<BasicResponse> {
  return await api.post<BasicResponse>('/api/auth/forgot-password', payload)
}

export async function verifyResetOtpRequest(payload: { email: string, otp: string }): Promise<{ success: boolean, data: { reset_token: string } }> {
  return await api.post<{ success: boolean, data: { reset_token: string } }>('/api/auth/verify-otp', payload)
}

export async function resetPasswordRequest(payload: { reset_token: string, new_password?: string }): Promise<BasicResponse> {
  return await api.post<BasicResponse>('/api/auth/reset-password', payload)
}
