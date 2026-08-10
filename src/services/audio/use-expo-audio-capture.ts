import { AudioModule, setAudioModeAsync, useAudioStream } from 'expo-audio'
import { useCallback } from 'react'

import type { AudioStreamBuffer } from 'expo-audio'

export interface AudioRecording {
  uri: string | null
}

export type PcmChunkHandler = (chunk: ArrayBuffer) => void

export interface AudioCapture {
  isRecording: boolean
  requestPermission: () => Promise<void>
  start: () => Promise<void>
  stop: () => Promise<AudioRecording>
}

export class AudioCaptureError extends Error {
  public constructor(message: string) {
    super(message)
    this.name = 'AudioCaptureError'
  }
}

export function useExpoAudioCapture(onPcmChunk?: PcmChunkHandler): AudioCapture {
  const stream = useAudioStream({
    channels: 1,
    encoding: 'int16',
    onBuffer: buffer => onPcmChunk?.(toBackendPcm(buffer)),
    sampleRate: 16000,
  })

  const requestPermission = useCallback(async () => {
    const permission = await AudioModule.requestRecordingPermissionsAsync()

    if (!permission.granted) {
      throw new AudioCaptureError('Microphone permission was not granted.')
    }

    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
  }, [])

  const start = useCallback(async () => {
    const permission = await AudioModule.getRecordingPermissionsAsync()

    if (!permission.granted) {
      await requestPermission()
    }

    await stream.stream.start()
  }, [requestPermission, stream.stream])

  const stop = useCallback(async (): Promise<AudioRecording> => {
    if (stream.isStreaming) {
      stream.stream.stop()
    }

    return { uri: null }
  }, [stream.isStreaming, stream.stream])

  return {
    isRecording: stream.isStreaming,
    requestPermission,
    start,
    stop,
  }
}

function toBackendPcm(buffer: AudioStreamBuffer): ArrayBuffer {
  if (buffer.sampleRate === 16000 && buffer.channels === 1)
    return buffer.data

  const source = new Int16Array(buffer.data)
  const sourceFrames = Math.floor(source.length / buffer.channels)
  const targetFrames = Math.max(1, Math.floor((sourceFrames * 16000) / buffer.sampleRate))
  const output = new Int16Array(targetFrames)

  for (let targetIndex = 0; targetIndex < targetFrames; targetIndex += 1) {
    const sourceIndex = Math.min(
      sourceFrames - 1,
      Math.floor((targetIndex * buffer.sampleRate) / 16000),
    )
    let mixed = 0
    for (let channel = 0; channel < buffer.channels; channel += 1) {
      mixed += source[sourceIndex * buffer.channels + channel] ?? 0
    }
    output[targetIndex] = Math.round(mixed / buffer.channels)
  }

  return output.buffer
}
