import { Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Mic, MicOff, X } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '@/theme/tokens'

import { LiveKitConversationStage } from '../components/livekit-conversation-stage'
import { usePracticeScreen } from '../hooks/use-practice-screen'

export function PracticeScreen() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { colorModes } = useTheme()
  const {
    clearError,
    endSession,
    errorMessage,
    handleMicrophonePress,
    isLiveKitConnected,
    isMicrophoneEnabled,
    room,
  } = usePracticeScreen()

  const handleEnd = async () => {
    await endSession()
    router.back()
  }

  const styles = StyleSheet.create({
    screen: { backgroundColor: colorModes.background.primary, flex: 1 },
    stage: { alignItems: 'center', flex: 1, justifyContent: 'flex-start', paddingTop: Math.max(insets.top, 24) },
    controls: { alignItems: 'center', flexDirection: 'row', gap: 16, justifyContent: 'center' },
    control: {
      alignItems: 'center',
      backgroundColor: colorModes.background.secondary,
      borderColor: colorModes.border.primary,
      borderRadius: 999,
      borderWidth: 1,
      height: 28,
      justifyContent: 'center',
      width: 28,
    },
    endControl: {
      alignItems: 'center',
      backgroundColor: colorModes.background.errorSolid,
      borderRadius: 999,
      height: 28,
      justifyContent: 'center',
      width: 28,
    },
    error: { color: colorModes.text.errorPrimary, fontSize: 14, marginBottom: 18, paddingHorizontal: 24, textAlign: 'center' },
  })

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.stage}>
        <LiveKitConversationStage
          activeColor={colorModes.foreground.errorPrimary}
          inactiveColor={colorModes.border.errorSubtle}
          room={room}
        />
      </View>

      {errorMessage && (
        <Pressable accessibilityRole="alert" onPress={clearError}>
          <Text style={styles.error}>{errorMessage}</Text>
        </Pressable>
      )}

      <View style={[styles.controls, { paddingBottom: Math.max(insets.bottom, 28) }]}>
        <Pressable
          accessibilityLabel={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
          disabled={!isLiveKitConnected}
          hitSlop={12}
          onPress={() => void handleMicrophonePress()}
          style={[styles.control, !isLiveKitConnected && { opacity: 0.45 }]}
        >
          {isMicrophoneEnabled
            ? <Mic color={colorModes.foreground.primary} size={16} />
            : <MicOff color={colorModes.foreground.primary} size={16} />}
        </Pressable>
        <Pressable accessibilityLabel="End conversation" hitSlop={12} onPress={() => void handleEnd()} style={styles.endControl}>
          <X color={colorModes.foreground.white} size={16} strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  )
}
