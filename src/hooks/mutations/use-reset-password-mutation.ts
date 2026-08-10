import { useMutation } from '@tanstack/react-query'

import { resetPasswordRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (payload: { reset_token: string, new_password?: string }) => resetPasswordRequest(payload),
    onError: (error: unknown) => {
      console.error('Reset password error:', parseApiErrorBody(error))
    },
  })
}
