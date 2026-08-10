import { useMutation } from '@tanstack/react-query'

import { registerRequest } from '@/services/auth'
import { parseApiErrorBody } from '@/utils/service-utils'

import type { RegisterPayload } from '@/types/auth'

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerRequest(payload),
    onError: (error: unknown) => {
      // You can add global toast or error handling here
      console.error('Registration error:', parseApiErrorBody(error))
    },
  })
}
