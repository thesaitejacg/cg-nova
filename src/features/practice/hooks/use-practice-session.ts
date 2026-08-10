import { useMutation } from '@tanstack/react-query'
import { useCallback, useState } from 'react'

import { useOnlineStatus } from '@/hooks/use-online-status'
import { liveKitSession } from '@/services/livekit/livekit-session'
import { createSessionRequest } from '@/services/practice-session'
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
  const recordTranscript = useSessionStore(state => state.recordTranscript)
  const user = useAuthStore(state => state.user)
  const isOnline = useOnlineStatus()
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(false)
  const [liveKitConnectionState, setLiveKitConnectionState] = useState<LiveKitConnectionState>('disconnected')

  const { isPending, mutateAsync } = useMutation({
    mutationFn: async (): Promise<PracticeSession> => {
      if (!user)
        throw new Error('Please log in before starting a practice session.')
      if (isOnline === false)
        throw new Error('You are offline. Reconnect to the internet and try again.')

      const session = await createSessionRequest({ userId: user.id })

      await liveKitSession.connect(session.id, {
        onError: error => setError(error.message),
        onRemoteAudio: () => setStatus('speaking'),
        onTranscript: recordTranscript,
        onStateChange: (state) => {
          setLiveKitConnectionState(state)
          if (state === 'connecting')
            setStatus('connecting')
          else if (state === 'reconnecting')
            setStatus('connecting')
          else if (state === 'connected')
            setStatus('ready')
          else
            setIsMicrophoneEnabled(false)
        },
        onUnexpectedDisconnect: error => setError(error.message),
      })
      setIsMicrophoneEnabled(true)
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
    const nextValue = !isMicrophoneEnabled
    await liveKitSession.setMicrophoneEnabled(nextValue)
    setIsMicrophoneEnabled(nextValue)
    setStatus(nextValue ? 'ready' : 'idle')
  }, [isMicrophoneEnabled, setStatus])

  return {
    isStarting: isPending,
    isMicrophoneEnabled,
    liveKitConnectionState,
    startSession,
    toggleMicrophone,
  }
}
