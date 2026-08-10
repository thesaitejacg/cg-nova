import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef } from 'react'

import { liveKitSession } from '@/services/livekit/livekit-session'
import { endSessionRequest } from '@/services/practice-session'
import { useAuthStore } from '@/stores/auth-store'
import { useSessionStore } from '@/stores/session-store'

import { usePracticeSession } from './use-practice-session'

export function usePracticeScreen() {
  const queryClient = useQueryClient()
  const hasStartedSessionRef = useRef(false)
  const hasEndedSessionRef = useRef(false)
  const errorMessage = useSessionStore(state => state.errorMessage)
  const clearError = useSessionStore(state => state.clearError)
  const resetSession = useSessionStore(state => state.reset)
  const setError = useSessionStore(state => state.setError)
  const session = useSessionStore(state => state.session)
  const user = useAuthStore(state => state.user)
  const {
    isMicrophoneEnabled,
    liveKitConnectionState,
    startSession,
    toggleMicrophone,
  } = usePracticeSession()

  useEffect(() => {
    if (hasStartedSessionRef.current)
      return

    hasStartedSessionRef.current = true
    void startSession()
  }, [startSession])

  const disconnect = useCallback(() => {
    if (!hasEndedSessionRef.current)
      void liveKitSession.disconnect()
  }, [])

  useEffect(() => () => disconnect(), [disconnect])

  const endSession = useCallback(async () => {
    if (hasEndedSessionRef.current)
      return

    hasEndedSessionRef.current = true
    try {
      if (session && user)
        await endSessionRequest(session.id, user.id)
      await queryClient.invalidateQueries({ queryKey: ['learning-sessions'] })
    }
    catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to end the practice session.')
    }
    finally {
      await liveKitSession.disconnect()
      resetSession()
    }
  }, [queryClient, resetSession, session, setError, user])

  const handleMicrophonePress = useCallback(async () => {
    try {
      await toggleMicrophone()
    }
    catch (error) {
      setError(error instanceof Error ? error.message : 'Microphone error')
    }
  }, [setError, toggleMicrophone])

  return {
    clearError,
    disconnect,
    endSession,
    errorMessage,
    handleMicrophonePress,
    isLiveKitConnected: liveKitConnectionState === 'connected' && liveKitSession.isConnected(),
    isMicrophoneEnabled,
    room: liveKitSession.getRoom(),
    session,
  }
}
