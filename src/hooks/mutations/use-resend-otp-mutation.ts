import { useMutation } from '@tanstack/react-query'

import { resendVerificationRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

import type { ResendVerificationPayload } from '@/types/auth'

export function useResendOtpMutation() {
  return useMutation({
    mutationFn: (payload: ResendVerificationPayload) => resendVerificationRequest(payload),
    onError: (error: unknown) => {
      console.error('Resend OTP error:', parseApiErrorBody(error))
    },
  })
}
