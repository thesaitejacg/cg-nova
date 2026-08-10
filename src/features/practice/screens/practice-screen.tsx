import { Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Mic, MicOff, X } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { LiveKitConversationStage } from '../components/livekit-conversation-stage'
import { usePracticeScreen } from '../hooks/use-practice-screen'

const styles = StyleSheet.create({
  screen: { backgroundColor: '#000000', flex: 1 },
  stage: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  controls: { alignItems: 'center', flexDirection: 'row', gap: 16, justifyContent: 'center' },
  control: { alignItems: 'center', backgroundColor: '#252525', borderColor: '#3A3A3A', borderRadius: 99, borderWidth: 1, height: 70, justifyContent: 'center', width: 70 },
  endControl: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 99, height: 70, justifyContent: 'center', width: 70 },
  error: { color: '#FF8D8D', fontSize: 14, marginBottom: 18, paddingHorizontal: 24, textAlign: 'center' },
})

export function PracticeScreen() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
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

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.stage}>
        <LiveKitConversationStage room={room} />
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
          onPress={() => void handleMicrophonePress()}
          style={[styles.control, !isLiveKitConnected && { opacity: 0.45 }]}
        >
          {isMicrophoneEnabled ? <Mic color="#FFFFFF" size={30} /> : <MicOff color="#FFFFFF" size={30} />}
        </Pressable>
        <Pressable accessibilityLabel="End conversation" onPress={() => void handleEnd()} style={styles.endControl}>
          <X color="#000000" size={34} strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  )
}
