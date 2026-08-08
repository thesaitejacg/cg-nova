import { Mic, X } from 'lucide-react-native';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useExpoAudioCapture } from '@/services/audio/useExpoAudioCapture';
import { avatarService } from '@/services/avatar/avatarService';
import { practiceWebSocketService } from '@/services/websocket/webSocketService';
import { useSessionStore } from '@/state/sessionStore';
import { colors } from '@/theme/colors';
import { DuixAvatarView } from '../../../../modules/duix-avatar';
import type { DuixAvatarStatus } from '../../../../modules/duix-avatar';

import { usePracticeSession } from '../hooks/usePracticeSession';
import { SubtitleCard } from '../components/SubtitleCard';

export function PracticeScreen() {
  const hasStartedSession = useRef(false);
  const errorMessage = useSessionStore((state) => state.errorMessage);
  const clearError = useSessionStore((state) => state.clearError);
  const markRecordingSaved = useSessionStore((state) => state.markRecordingSaved);
  const setError = useSessionStore((state) => state.setError);
  const setStatus = useSessionStore((state) => state.setStatus);
  const { startSession } = usePracticeSession();
  const session = useSessionStore((state) => state.session);
  const setSubtitle = useSessionStore((state) => state.setSubtitle);
  const subtitle = useSessionStore((state) => state.subtitle);
  const insets = useSafeAreaInsets();
  const [isReadyForLearner, setReadyForLearner] = useState(false);
  const coachAudioStarted = useRef(false);
  const pendingCoachText = useRef<string | null>(null);
  const audioCapture = useExpoAudioCapture((pcm) => {
    if (practiceWebSocketService.getState() === 'open') {
      if (!practiceWebSocketService.sendAudio(pcm)) {
        setError('Audio was captured, but the realtime connection is closed.');
      }
    }
  });

  const playCoachAudio = useCallback(
    async (audio: ArrayBuffer) => {
      try {
        const file = new File(Paths.cache, `nova-coach-${Date.now()}.wav`);
        file.create({ overwrite: true });
        file.write(new Uint8Array(audio));
        await avatarService.playAudioFile(file.uri);
      } catch (error) {
        coachAudioStarted.current = false;
        setReadyForLearner(false);
        setError(error instanceof Error ? error.message : 'Unable to play coach audio.');
      }
    },
    [setError],
  );

  useEffect(() => {
    const unsubscribe = practiceWebSocketService.subscribe((message) => {
      if (message.event === 'audio' && message.binary) {
        if (pendingCoachText.current) {
          setSubtitle({ speaker: 'Nova', text: pendingCoachText.current });
          pendingCoachText.current = null;
        }
        coachAudioStarted.current = true;
        setReadyForLearner(false);
        setStatus('speaking');
        void playCoachAudio(message.binary);
        return;
      }
      const payload = message.payload as
        { coach_text?: string; message?: string; text?: string } | undefined;
      if (message.event === 'session_started' && payload?.coach_text) {
        pendingCoachText.current = payload.coach_text;
        setReadyForLearner(false);
        setStatus('connecting');
      } else if (message.event === 'partial_transcript' || message.event === 'final_transcript') {
        if (payload?.text) setSubtitle({ speaker: 'You', text: payload.text });
      } else if (message.event === 'turn_result' && payload?.coach_text) {
        pendingCoachText.current = payload.coach_text;
        setReadyForLearner(false);
        setStatus('connecting');
      } else if (message.event === 'processing') {
        setStatus('connecting');
      } else if (message.event === 'error') {
        setError(payload?.message ?? 'Realtime session failed.');
      } else if (message.event === 'connection_closed') {
        setReadyForLearner(false);
        setError(payload?.message ?? 'Realtime connection closed. Start a new session.');
      } else if (message.event === 'connection_error') {
        setReadyForLearner(false);
        setError(payload?.message ?? 'Realtime connection failed. Check the backend URL.');
      }
    });
    return unsubscribe;
  }, [playCoachAudio, setError, setStatus, setSubtitle]);

  useEffect(
    () => () => {
      if (session && practiceWebSocketService.getState() === 'open') {
        practiceWebSocketService.send({ event: 'end_session', status: 'abandoned' });
        practiceWebSocketService.disconnect();
      }
    },
    [session],
  );

  const startAvatar = useCallback(() => {
    if (!hasStartedSession.current) {
      hasStartedSession.current = true;
      void startSession();
    }
  }, [startSession]);

  const handleStatus = useCallback(
    (event: { nativeEvent: DuixAvatarStatus }) => {
      if (event.nativeEvent.stage === 'playing') {
        setReadyForLearner(false);
      } else if (event.nativeEvent.stage === 'ready' && coachAudioStarted.current) {
        coachAudioStarted.current = false;
        if (practiceWebSocketService.send({ event: 'coach_audio_finished' })) {
          setReadyForLearner(true);
          setStatus('ready');
        } else {
          setReadyForLearner(false);
          setError('Realtime connection closed. Start a new session.');
        }
      }
      if (event.nativeEvent.stage === 'error') setError(event.nativeEvent.message);
    },
    [setError, setStatus],
  );

  const handleMicrophonePress = async () => {
    if (
      !audioCapture.isRecording &&
      (!isReadyForLearner || practiceWebSocketService.getState() !== 'open')
    ) {
      return;
    }

    try {
      if (audioCapture.isRecording) {
        const recording = await audioCapture.stop();
        markRecordingSaved(recording.uri);
        if (!practiceWebSocketService.send({ event: 'audio_end' })) {
          setReadyForLearner(false);
          setError('Realtime connection closed. Start a new session.');
          return;
        }
        setReadyForLearner(false);
        setStatus('connecting');
      } else {
        await audioCapture.start();
        setReadyForLearner(false);
        setStatus('recording');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to access the microphone.');
    }
  };

  return (
    <View style={styles.screen}>
      <DuixAvatarView onLayout={startAvatar} onStatusChange={handleStatus} style={styles.avatar} />
      <View style={[styles.captionOverlay, { bottom: insets.bottom + 120 }]}>
        <SubtitleCard subtitle={subtitle} />
      </View>
      {errorMessage ? (
        <View style={[styles.error, { top: insets.top + 12 }]}>
          <Text selectable style={styles.errorText}>
            {errorMessage}
          </Text>
          <Pressable
            accessibilityLabel="Dismiss error"
            onPress={clearError}
            style={styles.dismissError}
          >
            <X color={colors.textInverse} size={20} />
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.controls, { bottom: insets.bottom + 32 }]}>
        <Pressable
          accessibilityLabel="Record voice"
          disabled={
            !session ||
            practiceWebSocketService.getState() !== 'open' ||
            (!isReadyForLearner && !audioCapture.isRecording)
          }
          onPress={() => void handleMicrophonePress()}
          style={[
            styles.control,
            audioCapture.isRecording && styles.controlActive,
            (!session ||
              practiceWebSocketService.getState() !== 'open' ||
              (!isReadyForLearner && !audioCapture.isRecording)) &&
              styles.controlDisabled,
          ]}
        >
          <Mic color={colors.textInverse} size={32} />
        </Pressable>
      </View>
      <Text style={[styles.attribution, { bottom: insets.bottom + 8 }]}>Powered by Duix.com</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  attribution: { color: colors.muted, fontSize: 12, position: 'absolute', right: 20 },
  avatar: { backgroundColor: colors.background, flex: 1, width: '100%' },
  control: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  captionOverlay: {
    left: 24,
    position: 'absolute',
    right: 24,
  },
  controlActive: { backgroundColor: colors.brandDark },
  controlDisabled: { opacity: 0.45 },
  controls: {
    bottom: 36,
    flexDirection: 'row',
    gap: 20,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  error: {
    alignItems: 'center',
    backgroundColor: 'rgba(180, 35, 24, 0.9)',
    flexDirection: 'row',
    gap: 12,
    left: 24,
    padding: 12,
    position: 'absolute',
    right: 24,
  },
  errorText: { color: colors.textInverse, flex: 1, textAlign: 'center' },
  dismissError: { padding: 4 },
  screen: { backgroundColor: colors.background, flex: 1 },
});
