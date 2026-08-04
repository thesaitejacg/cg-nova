import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useCallback } from 'react';

export type AudioRecording = {
  uri: string | null;
};

export type AudioCapture = {
  isRecording: boolean;
  requestPermission: () => Promise<void>;
  start: () => Promise<void>;
  stop: () => Promise<AudioRecording>;
};

export class AudioCaptureError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'AudioCaptureError';
  }
}

export function useExpoAudioCapture(): AudioCapture {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const requestPermission = useCallback(async () => {
    const permission = await AudioModule.requestRecordingPermissionsAsync();

    if (!permission.granted) {
      throw new AudioCaptureError('Microphone permission was not granted.');
    }

    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
  }, []);

  const start = useCallback(async () => {
    const permission = await AudioModule.getRecordingPermissionsAsync();

    if (!permission.granted) {
      await requestPermission();
    }

    await recorder.prepareToRecordAsync();
    recorder.record();
  }, [recorder, requestPermission]);

  const stop = useCallback(async (): Promise<AudioRecording> => {
    if (recorder.isRecording) {
      await recorder.stop();
    }

    return { uri: recorder.uri };
  }, [recorder]);

  return {
    isRecording: recorderState.isRecording,
    requestPermission,
    start,
    stop,
  };
}
