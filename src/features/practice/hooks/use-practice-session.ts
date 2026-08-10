import { useMutation } from '@tanstack/react-query'
import { useCallback, useState } from 'react'

import { getEnvironment } from '@/config/env'
import { avatarService } from '@/services/avatar/avatar-service'
import { liveKitSession } from '@/services/livekit/livekit-session'
import { createSessionRequest } from '@/services/practice-session'
import { practiceWebSocketService } from '@/services/websocket/web-socket-service'
import { useAuthStore } from '@/stores/auth-store'
import { useSessionStore } from '@/stores/session-store'

import type { PracticeSession } from '@/features/practice/types'
import type { LiveKitConnectionState } from '@/services/livekit/livekit-session'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to start your practice session.'
}

export function usePracticeSession() {
  const setError = useSessionStore(state => state.setError)
  const setSession = useSessionStore(state => state.setSession)
  const setStatus = useSessionStore(state => state.setStatus)
  const user = useAuthStore(state => state.user)
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(false)
  const [liveKitConnectionState, setLiveKitConnectionState] = useState<LiveKitConnectionState>('disconnected')
  const { voiceTransport } = getEnvironment()

  const { isPending, mutateAsync } = useMutation({
    mutationFn: async (): Promise<PracticeSession> => {
      if (!user)
        throw new Error('Please log in before starting a practice session.')

      const session = await createSessionRequest({ userId: user.id })

      if (voiceTransport === 'livekit') {
        await liveKitSession.connect(session.id, {
          onError: error => setError(error.message),
          onRemoteAudio: () => setStatus('speaking'),
          onStateChange: (state) => {
            setLiveKitConnectionState(state)
            if (state === 'connecting')
              setStatus('connecting')
            else if (state === 'connected')
              setStatus('ready')
            else
              setIsMicrophoneEnabled(false)
          },
        })
        setIsMicrophoneEnabled(true)
        return session
      }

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

  const toggleMicrophone = useCallback(async () => {
    if (voiceTransport !== 'livekit')
      return

    const nextValue = !isMicrophoneEnabled
    await liveKitSession.setMicrophoneEnabled(nextValue)
    setIsMicrophoneEnabled(nextValue)
    setStatus(nextValue ? 'ready' : 'idle')
  }, [isMicrophoneEnabled, setStatus, voiceTransport])

  return {
    isStarting: isPending,
    isMicrophoneEnabled,
    liveKitConnectionState,
    startSession,
    toggleMicrophone,
    voiceTransport,
  }
}
