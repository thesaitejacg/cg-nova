import { Mic } from 'lucide-react-native';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useExpoAudioCapture } from '@/services/audio/useExpoAudioCapture';
import { avatarService } from '@/services/avatar/avatarService';
import { practiceWebSocketService } from '@/services/websocket/webSocketService';
import { useSessionStore } from '@/state/sessionStore';
import { colors } from '@/theme/colors';
import { DuixAvatarView } from '../../../../modules/duix-avatar';
import type { DuixAvatarStatus } from '../../../../modules/duix-avatar';

import { usePracticeSession } from '../hooks/usePracticeSession';
import { SessionStatus } from '../components/SessionStatus';
import { SubtitleCard } from '../components/SubtitleCard';

export function PracticeScreen() {
  const hasStartedSession = useRef(false);
  const errorMessage = useSessionStore((state) => state.errorMessage);
  const markRecordingSaved = useSessionStore((state) => state.markRecordingSaved);
  const setError = useSessionStore((state) => state.setError);
  const setStatus = useSessionStore((state) => state.setStatus);
  const { startSession } = usePracticeSession();
  const session = useSessionStore((state) => state.session);
  const status = useSessionStore((state) => state.status);
  const setSubtitle = useSessionStore((state) => state.setSubtitle);
  const subtitle = useSessionStore((state) => state.subtitle);
  const [isCoachSpeaking, setCoachSpeaking] = useState(false);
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
        setCoachSpeaking(false);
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
        setCoachSpeaking(true);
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
        setCoachSpeaking(true);
        setReadyForLearner(false);
      } else if (event.nativeEvent.stage === 'ready' && coachAudioStarted.current) {
        coachAudioStarted.current = false;
        setCoachSpeaking(false);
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
      <View style={styles.overlay}>
        <SessionStatus status={isCoachSpeaking ? 'speaking' : status} />
        <SubtitleCard subtitle={subtitle} />
      </View>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <View style={styles.controls}>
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
      <Text style={styles.attribution}>Powered by Duix.com</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  attribution: { bottom: 20, color: colors.muted, fontSize: 12, position: 'absolute', right: 20 },
  avatar: { backgroundColor: colors.background, flex: 1, width: '100%' },
  control: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  overlay: {
    gap: 12,
    left: 24,
    position: 'absolute',
    right: 24,
    top: 24,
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
    backgroundColor: 'rgba(180, 35, 24, 0.9)',
    color: colors.textInverse,
    left: 24,
    padding: 12,
    position: 'absolute',
    right: 24,
    textAlign: 'center',
    top: 24,
  },
  screen: { backgroundColor: colors.background, flex: 1 },
});
