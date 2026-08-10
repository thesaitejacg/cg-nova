import { useMutation } from '@tanstack/react-query'

import { forgotPasswordRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (payload: { email: string }) => forgotPasswordRequest(payload),
    onError: (error: unknown) => {
      console.error('Forgot password error:', parseApiErrorBody(error))
    },
  })
}
