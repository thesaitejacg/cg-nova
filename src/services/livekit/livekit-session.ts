import {
  AudioSession,
} from '@livekit/react-native'
import {
  ConnectionState,
  Room,
  RoomEvent,
} from 'livekit-client'
import { AppState } from 'react-native'

import { createLiveKitTokenRequest } from '@/services/practice-session'

import type { AppStateStatus } from 'react-native'

export type LiveKitConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

export interface LiveKitTranscript {
  speaker: 'Nova' | 'You'
  text: string
  timestamp: string
}

export interface LiveKitSessionCallbacks {
  onStateChange?: (state: LiveKitConnectionState) => void
  onRemoteAudio?: () => void
  onTranscript?: (transcript: LiveKitTranscript) => void
  onError?: (error: Error) => void
  onUnexpectedDisconnect?: (error: Error) => void
}

export class LiveKitSession {
  private room: Room | null = null
  private microphoneEnabled = false
  private microphoneWasEnabledBeforeBackground = false
  private connectionGeneration = 0
  private connectPromise: Promise<void> | null = null

  public constructor() {
    AppState.addEventListener('change', (nextAppState) => {
      void this.handleAppStateChange(nextAppState)
    })
  }

  private async handleAppStateChange(nextAppState: AppStateStatus): Promise<void> {
    if (nextAppState === 'active') {
      if (this.microphoneWasEnabledBeforeBackground && this.isConnected()) {
        await this.setMicrophoneEnabled(true).catch(() => undefined)
      }
      this.microphoneWasEnabledBeforeBackground = false
      return
    }

    if (!this.microphoneEnabled || !this.isConnected())
      return

    this.microphoneWasEnabledBeforeBackground = true
    await this.setMicrophoneEnabled(false).catch(() => undefined)
  }

  public async connect(sessionId: string, callbacks: LiveKitSessionCallbacks = {}): Promise<void> {
    if (this.connectPromise)
      return this.connectPromise
    if (this.room)
      return

    const generation = ++this.connectionGeneration
    this.connectPromise = this.connectInternal(sessionId, generation, callbacks)
      .finally(() => {
        this.connectPromise = null
      })

    return this.connectPromise
  }

  // Connection setup must coordinate token acquisition, native audio, and room lifecycle.
  // eslint-disable-next-line complexity
  private async connectInternal(
    sessionId: string,
    generation: number,
    callbacks: LiveKitSessionCallbacks,
  ): Promise<void> {
    callbacks.onStateChange?.('connecting')
    const credentials = await createLiveKitTokenRequest(sessionId)
    if (generation !== this.connectionGeneration)
      return

    const room = new Room()
    this.room = room

    room.registerTextStreamHandler('lk.transcription', (reader, participant) => {
      void reader.readAll()
        .then((text) => {
          const normalizedText = text.trim()
          if (!normalizedText)
            return
          callbacks.onTranscript?.({
            speaker: participant.identity.startsWith('nova-user-') ? 'You' : 'Nova',
            text: normalizedText,
            timestamp: new Date().toISOString(),
          })
        })
        .catch(() => undefined)
    })

    room.on(RoomEvent.TrackSubscribed, (track) => {
      // React Native does not have a DOM. LiveKit's native WebRTC audio
      // session handles subscribed audio; track.attach() is browser-only.
      if (track.kind === 'audio')
        callbacks.onRemoteAudio?.()
    })
    room.on(RoomEvent.Disconnected, () => {
      if (this.room !== room)
        return

      this.room = null
      this.microphoneEnabled = false
      callbacks.onStateChange?.('disconnected')
      callbacks.onUnexpectedDisconnect?.(new Error('LiveKit connection was lost. Please start a new session.'))
    })
    room.on(RoomEvent.Reconnecting, () => callbacks.onStateChange?.('reconnecting'))
    room.on(RoomEvent.Reconnected, () => callbacks.onStateChange?.('connected'))
    room.on(RoomEvent.ConnectionStateChanged, (state) => {
      if (state === 'connected') {
        callbacks.onStateChange?.('connected')
      }
    })

    try {
      await AudioSession.startAudioSession()
      await room.connect(credentials.livekit_url, credentials.token)
      if (generation !== this.connectionGeneration) {
        await room.disconnect()
        return
      }
      await room.localParticipant.setMicrophoneEnabled(true)
      this.microphoneEnabled = true
      callbacks.onStateChange?.('connected')
    }
    catch (error) {
      if (this.room === room)
        this.room = null
      this.microphoneEnabled = false
      await AudioSession.stopAudioSession().catch(() => undefined)
      if (generation !== this.connectionGeneration)
        return
      callbacks.onStateChange?.('disconnected')
      const normalizedError = error instanceof Error ? error : new Error('Unable to connect to LiveKit.')
      callbacks.onError?.(normalizedError)
      throw normalizedError
    }
  }

  public async setMicrophoneEnabled(enabled: boolean): Promise<void> {
    if (!this.room || this.room.state !== ConnectionState.Connected) {
      throw new Error('LiveKit session is not connected. Please start a new practice session.')
    }
    await this.room.localParticipant.setMicrophoneEnabled(enabled)
    this.microphoneEnabled = enabled
  }

  public isMicrophoneEnabled(): boolean {
    return this.microphoneEnabled
  }

  public isConnected(): boolean {
    return this.room?.state === ConnectionState.Connected
  }

  public async disconnect(): Promise<void> {
    this.connectionGeneration += 1
    const room = this.room
    this.room = null
    if (room)
      await room.disconnect()
    this.microphoneEnabled = false
    this.microphoneWasEnabledBeforeBackground = false
    await AudioSession.stopAudioSession().catch(() => undefined)
  }

  public getRoom(): Room | null {
    return this.room
  }
}

export const liveKitSession = new LiveKitSession()
