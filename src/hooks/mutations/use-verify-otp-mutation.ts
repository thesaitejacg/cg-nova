import { useMutation } from '@tanstack/react-query'

import { verifyRegistrationRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

import type { VerifyRegistrationPayload } from '@/types/auth'

export function useVerifyOtpMutation() {
  return useMutation({
    mutationFn: (payload: VerifyRegistrationPayload) => verifyRegistrationRequest(payload),
    onError: (error: unknown) => {
      console.error('Verify OTP error:', parseApiErrorBody(error))
    },
  })
}
