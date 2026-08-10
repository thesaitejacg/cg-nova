import { useCallback, useEffect, useRef, useState } from 'react'

import { useExpoAudioCapture } from '@/services/audio/use-expo-audio-capture'
import { liveKitSession } from '@/services/livekit/livekit-session'
import { practiceWebSocketService } from '@/services/websocket/web-socket-service'
import { useSessionStore } from '@/stores/session-store'

import { usePracticeSession } from './use-practice-session'
import { usePracticeWebSocket } from './use-practice-websocket'

import type { DuixAvatarStatus } from '../../../../modules/duix-avatar'

/* eslint-disable max-lines-per-function */
export function usePracticeScreen() {
  const hasStartedSessionRef = useRef(false)
  const errorMessage = useSessionStore(state => state.errorMessage)
  const clearError = useSessionStore(state => state.clearError)
  const markRecordingSaved = useSessionStore(state => state.markRecordingSaved)
  const setError = useSessionStore(state => state.setError)
  const setStatus = useSessionStore(state => state.setStatus)
  const {
    isMicrophoneEnabled,
    liveKitConnectionState,
    startSession,
    toggleMicrophone,
    voiceTransport,
  } = usePracticeSession()
  const session = useSessionStore(state => state.session)
  const setSubtitle = useSessionStore(state => state.setSubtitle)
  const subtitle = useSessionStore(state => state.subtitle)
  const [isReadyForLearner, setIsReadyForLearner] = useState(false)

  const coachAudioStartedRef = useRef(false)
  const pendingCoachTextRef = useRef<string | null>(null)

  const audioCapture = useExpoAudioCapture((pcm) => {
    if (practiceWebSocketService.getState() === 'open') {
      if (!practiceWebSocketService.sendAudio(pcm)) {
        setError('Audio was captured, but the realtime connection is closed.')
      }
    }
  })

  const disconnect = useCallback(() => {
    if (voiceTransport === 'livekit') {
      void liveKitSession.disconnect()
      return
    }

    if (session && practiceWebSocketService.getState() === 'open') {
      practiceWebSocketService.send({ event: 'end_session', status: 'abandoned' })
      practiceWebSocketService.disconnect()
    }
  }, [session, voiceTransport])

  usePracticeWebSocket({
    pendingCoachTextRef,
    coachAudioStartedRef,
    setIsReadyForLearner,
    setStatus,
    setSubtitle,
    setError,
  })

  useEffect(
    () => () => disconnect(),
    [disconnect],
  )

  const startAvatar = useCallback(() => {
    if (!hasStartedSessionRef.current) {
      hasStartedSessionRef.current = true
      void startSession()
    }
  }, [startSession])

  const handleLiveKitMicrophonePress = useCallback(async () => {
    try {
      await toggleMicrophone()
    }
    catch (err) {
      setError(err instanceof Error ? err.message : 'Microphone error')
    }
  }, [setError, toggleMicrophone])

  useEffect(() => {
    if (voiceTransport !== 'livekit' || hasStartedSessionRef.current)
      return

    hasStartedSessionRef.current = true
    void startSession()
  }, [startSession, voiceTransport])

  const handleStatus = useCallback(
    (event: { nativeEvent: DuixAvatarStatus }) => {
      if (event.nativeEvent.stage === 'playing') {
        setIsReadyForLearner(false)
      }
      else if (event.nativeEvent.stage === 'ready' && coachAudioStartedRef.current) {
        coachAudioStartedRef.current = false
        if (practiceWebSocketService.send({ event: 'coach_audio_finished' })) {
          setIsReadyForLearner(true)
          setStatus('ready')
        }
        else {
          setIsReadyForLearner(false)
          setError('Realtime connection closed. Start a new session.')
        }
      }
      if (event.nativeEvent.stage === 'error')
        setError(event.nativeEvent.message)
    },
    [setError, setStatus],
  )

  const handleMicrophonePress = async () => {
    if (voiceTransport === 'livekit') {
      await handleLiveKitMicrophonePress()
      return
    }

    if (
      !audioCapture.isRecording
      && (!isReadyForLearner || practiceWebSocketService.getState() !== 'open')
    ) {
      return
    }

    try {
      if (audioCapture.isRecording) {
        const recording = await audioCapture.stop()
        markRecordingSaved(recording.uri)
        if (!practiceWebSocketService.send({ event: 'audio_end' })) {
          setIsReadyForLearner(false)
          setError('Realtime connection closed. Start a new session.')
        }
        else {
          setIsReadyForLearner(false)
          setStatus('connecting')
        }
      }
      else {
        setIsReadyForLearner(false)
        setStatus('recording')
        await audioCapture.start()
        if (!practiceWebSocketService.send({ event: 'audio_start' })) {
          setError('Realtime connection closed. Start a new session.')
          await audioCapture.stop()
        }
      }
    }
    catch (err) {
      setError(err instanceof Error ? err.message : 'Microphone error')
      setIsReadyForLearner(false)
    }
  }

  return {
    errorMessage,
    clearError,
    session,
    subtitle,
    isReadyForLearner,
    audioCapture,
    startAvatar,
    handleStatus,
    handleMicrophonePress,
    isLiveKit: voiceTransport === 'livekit',
    isMicrophoneEnabled,
    isLiveKitConnected: liveKitConnectionState === 'connected' && liveKitSession.isConnected(),
    disconnect,
    room: liveKitSession.getRoom(),
  }
}
