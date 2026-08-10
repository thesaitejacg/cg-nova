import { useMutation } from '@tanstack/react-query'

import { loginRequest } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'

import type { LoginPayload, LoginResponse } from '@/types/auth'

export function useLoginMutation() {
  const setAuth = useAuthStore(state => state.setAuth)

  return useMutation<LoginResponse, Error, LoginPayload>({
    mutationFn: loginRequest,
    onSuccess: async (data) => {
      // Upon successful login, save tokens and user profile to Zustand and SecureStore
      await setAuth(data.data.user, data.data.access_token, data.data.refresh_token)
    },
  })
}
