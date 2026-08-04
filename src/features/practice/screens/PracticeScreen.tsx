import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useExpoAudioCapture } from '@/services/audio/useExpoAudioCapture';
import { useSessionStore } from '@/state/sessionStore';

import { AvatarPlaceholder } from '../components/AvatarPlaceholder';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { SessionStatus } from '../components/SessionStatus';
import { SubtitleCard } from '../components/SubtitleCard';
import { usePracticeSession } from '../hooks/usePracticeSession';

export function PracticeScreen() {
  const audioCapture = useExpoAudioCapture();
  const errorMessage = useSessionStore((state) => state.errorMessage);
  const markRecordingSaved = useSessionStore((state) => state.markRecordingSaved);
  const setError = useSessionStore((state) => state.setError);
  const setStatus = useSessionStore((state) => state.setStatus);
  const status = useSessionStore((state) => state.status);
  const subtitle = useSessionStore((state) => state.subtitle);
  const { isStarting, startSession } = usePracticeSession();

  useEffect(() => {
    void startSession();
  }, [startSession]);

  const handleMicrophonePress = async () => {
    try {
      if (audioCapture.isRecording) {
        const recording = await audioCapture.stop();
        markRecordingSaved(recording.uri);
        setStatus('ready');
        return;
      }

      await audioCapture.start();
      setStatus('recording');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to access the microphone.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <SessionStatus status={status} />
      <AvatarPlaceholder />
      <SubtitleCard subtitle={subtitle} />
      {errorMessage ? (
        <Text selectable style={styles.errorMessage}>
          {errorMessage}
        </Text>
      ) : null}
      <View style={styles.microphoneArea}>
        <MicrophoneButton
          disabled={
            isStarting || status === 'connecting' || status === 'error' || status === 'idle'
          }
          isRecording={audioCapture.isRecording}
          onPress={() => void handleMicrophonePress()}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 24,
    paddingBottom: 32,
    gap: 24,
  },
  errorMessage: {
    color: '#B42318',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  microphoneArea: {
    alignItems: 'center',
    paddingTop: 4,
  },
});
