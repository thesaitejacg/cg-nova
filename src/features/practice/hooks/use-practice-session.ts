import { useMutation } from '@tanstack/react-query'
import { useCallback } from 'react'

import { getEnvironment } from '@/config/env'
import { avatarService } from '@/services/avatar/avatar-service'
import { createSessionRequest, identifyUserRequest } from '@/services/practice-session'
import { practiceWebSocketService } from '@/services/websocket/web-socket-service'
import { useSessionStore } from '@/stores/session-store'

import type { PracticeSession } from '@/features/practice/types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to start your practice session.'
}

export function usePracticeSession() {
  const setError = useSessionStore(state => state.setError)
  const setSession = useSessionStore(state => state.setSession)
  const setStatus = useSessionStore(state => state.setStatus)

  const { isPending, mutateAsync } = useMutation({
    mutationFn: async (): Promise<PracticeSession> => {
      const { learnerEmail } = getEnvironment()
      const user = await identifyUserRequest(learnerEmail)
      const session = await createSessionRequest({ userId: user.id })
      await avatarService.initialize()
      await avatarService.startSession(session)
      await practiceWebSocketService.connect(session.id)
      return session
    },
    onError: error => setError(getErrorMessage(error)),
    onMutate: () => setStatus('connecting'),
    onSuccess: session => setSession(session),
  })

  const startSession = useCallback(async () => {
    await mutateAsync()
  }, [mutateAsync])

  return {
    isStarting: isPending,
    startSession,
  }
}
