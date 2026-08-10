import { File, Paths } from 'expo-file-system'
import { useCallback, useEffect } from 'react'

import { avatarService } from '@/services/avatar/avatar-service'
import { practiceWebSocketService } from '@/services/websocket/web-socket-service'

import type { PracticeSessionStatus, SessionSubtitle } from '../types'
import type { WebSocketMessage } from '@/services/websocket/web-socket-service'

interface UsePracticeWebSocketParams {
  pendingCoachTextRef: React.MutableRefObject<string | null>
  coachAudioStartedRef: React.MutableRefObject<boolean>
  setIsReadyForLearner: (ready: boolean) => void
  setStatus: (status: PracticeSessionStatus) => void
  setSubtitle: (subtitle: SessionSubtitle) => void
  setError: (error: string) => void
}

export function usePracticeWebSocket({
  pendingCoachTextRef,
  coachAudioStartedRef,
  setIsReadyForLearner,
  setStatus,
  setSubtitle,
  setError,
}: UsePracticeWebSocketParams) {
  const playCoachAudio = useCallback(
    async (audio: ArrayBuffer) => {
      try {
        const file = new File(Paths.cache, `nova-coach-${Date.now()}.wav`)
        file.create({ overwrite: true })
        file.write(new Uint8Array(audio))
        await avatarService.playAudioFile(file.uri)
      }
      catch (error) {
        coachAudioStartedRef.current = false
        setIsReadyForLearner(false)
        setError(error instanceof Error ? error.message : 'Unable to play coach audio.')
      }
    },
    [coachAudioStartedRef, setIsReadyForLearner, setError],
  )

  const handleMessage = useCallback((message: WebSocketMessage) => {
    if (message.event === 'audio' && message.binary) {
      if (pendingCoachTextRef.current) {
        setSubtitle({ speaker: 'Nova', text: pendingCoachTextRef.current })
        pendingCoachTextRef.current = null
      }
      coachAudioStartedRef.current = true
      setIsReadyForLearner(false)
      setStatus('speaking')
      void playCoachAudio(message.binary)
      return
    }
    const payload = message.payload as
      | { coach_text?: string, message?: string, text?: string }
      | undefined

    const setCoachText = () => {
      if (payload?.coach_text) {
        pendingCoachTextRef.current = payload.coach_text
        setIsReadyForLearner(false)
        setStatus('connecting')
      }
    }

    const setTranscript = () => {
      if (payload?.text)
        setSubtitle({ speaker: 'You', text: payload.text })
    }

    const setConnError = (defaultMsg: string) => {
      setIsReadyForLearner(false)
      setError(payload?.message ?? defaultMsg)
    }

    const handlers: Record<string, () => void> = {
      session_started: setCoachText,
      turn_result: setCoachText,
      partial_transcript: setTranscript,
      final_transcript: setTranscript,
      processing: () => setStatus('connecting'),
      error: () => setError(payload?.message ?? 'Realtime session failed.'),
      connection_closed: () => setConnError('Realtime connection closed. Start a new session.'),
      connection_error: () => setConnError('Realtime connection failed. Check the backend URL.'),
    }

    if (handlers[message.event]) {
      handlers[message.event]()
    }
  }, [pendingCoachTextRef, coachAudioStartedRef, setIsReadyForLearner, setStatus, setSubtitle, setError, playCoachAudio])

  useEffect(() => {
    const unsubscribe = practiceWebSocketService.subscribe(handleMessage)
    return unsubscribe
  }, [handleMessage])
}
