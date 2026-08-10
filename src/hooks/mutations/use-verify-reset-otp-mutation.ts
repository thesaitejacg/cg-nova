import { useMutation } from '@tanstack/react-query'

import { verifyResetOtpRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

export function useVerifyResetOtpMutation() {
  return useMutation({
    mutationFn: (payload: { email: string, otp: string }) => verifyResetOtpRequest(payload),
    onError: (error: unknown) => {
      console.error('Verify reset OTP error:', parseApiErrorBody(error))
    },
  })
}
