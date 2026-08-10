import {
  AudioSession,
} from '@livekit/react-native'
import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
} from 'livekit-client'

import { createLiveKitTokenRequest } from '@/services/practice-session'

export type LiveKitConnectionState = 'disconnected' | 'connecting' | 'connected'

export interface LiveKitSessionCallbacks {
  onStateChange?: (state: LiveKitConnectionState) => void
  onRemoteAudio?: () => void
  onError?: (error: Error) => void
}

export class LiveKitSession {
  private room: Room | null = null
  private microphoneEnabled = false

  public async connect(sessionId: string, callbacks: LiveKitSessionCallbacks = {}): Promise<void> {
    if (this.room) {
      return
    }

    callbacks.onStateChange?.('connecting')
    const credentials = await createLiveKitTokenRequest(sessionId)
    const room = new Room()
    this.room = room

    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === Track.Kind.Audio) {
        track.attach()
        callbacks.onRemoteAudio?.()
      }
    })
    room.on(RoomEvent.Disconnected, () => callbacks.onStateChange?.('disconnected'))
    room.on(RoomEvent.ConnectionStateChanged, (state) => {
      if (state === 'connected') {
        callbacks.onStateChange?.('connected')
      }
    })

    try {
      await AudioSession.startAudioSession()
      await room.connect(credentials.livekit_url, credentials.token)
      await room.localParticipant.setMicrophoneEnabled(true)
      this.microphoneEnabled = true
      callbacks.onStateChange?.('connected')
    }
    catch (error) {
      this.room = null
      this.microphoneEnabled = false
      await AudioSession.stopAudioSession().catch(() => undefined)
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
    const room = this.room
    this.room = null
    if (room) {
      room.remoteParticipants.forEach(participant => participant.audioTrackPublications.forEach(publication => publication.track?.detach()))
      await room.disconnect()
    }
    this.microphoneEnabled = false
    await AudioSession.stopAudioSession().catch(() => undefined)
  }

  public getRoom(): Room | null {
    return this.room
  }
}

export const liveKitSession = new LiveKitSession()
