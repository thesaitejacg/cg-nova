import { Stack } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { colors } from '@/theme/colors'

import { DuixAvatarView } from '../../../../modules/duix-avatar'
import { AvatarPlaceholder } from '../components/avatar-placeholder'
import { LiveKitConversationStage } from '../components/livekit-conversation-stage'
import { MicrophoneButton } from '../components/microphone-button'
import { SubtitleCard } from '../components/subtitle-card'
import { usePracticeScreen } from '../hooks/use-practice-screen'

const styles = StyleSheet.create({
  avatarContainer: { flex: 1, position: 'relative' as const },
  avatarView: { flex: 1, height: '100%', width: '100%' },
  bottomControls: {
    alignItems: 'center' as const,
    backgroundColor: colors.background,
    gap: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 16,
    width: '100%',
  },
  errorBanner: {
    alignItems: 'center' as const,
    backgroundColor: colors.error,
    borderRadius: 12,
    flexDirection: 'row' as const,
    gap: 12,
    left: 24,
    padding: 12,
    position: 'absolute' as const,
    right: 24,
  },
  errorText: { color: colors.textInverse, flex: 1, textAlign: 'center' as const },
  dismissError: { padding: 4 },
  screen: { backgroundColor: colors.background, flex: 1 },
})

export function PracticeScreen() {
  const insets = useSafeAreaInsets()
  const {
    errorMessage,
    clearError,
    session,
    subtitle,
    isReadyForLearner,
    audioCapture,
    startAvatar,
    handleStatus,
    handleMicrophonePress,
    isLiveKit,
    isMicrophoneEnabled,
    isLiveKitConnected,
    room,
  } = usePracticeScreen()

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.avatarContainer}>
        {isLiveKit
          ? <LiveKitConversationStage room={room} />
          : session
            ? (
                <DuixAvatarView
                  onLayout={startAvatar}
                  onStatusChange={handleStatus}
                  style={styles.avatarView}
                />
              )
            : (
                <AvatarPlaceholder />
              )}

        {errorMessage && (
          <View style={[styles.errorBanner, { top: insets.top + 16 }]}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <Text onPress={clearError} style={styles.dismissError}>
              ✕
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.bottomControls, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        {subtitle && <SubtitleCard subtitle={subtitle} />}
        <MicrophoneButton
          disabled={isLiveKit ? (!session || !isLiveKitConnected) : (!isReadyForLearner && !audioCapture.isRecording)}
          isRecording={isLiveKit ? isMicrophoneEnabled : audioCapture.isRecording}
          onPress={() => void handleMicrophonePress()}
        />
      </View>
    </View>
  )
}
