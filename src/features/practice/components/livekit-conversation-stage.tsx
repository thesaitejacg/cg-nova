import { BarVisualizer, RoomContext, useVoiceAssistant } from '@livekit/react-native'
import { StyleSheet, Text, View } from 'react-native'

import { colors } from '@/theme/colors'

import type { Room } from 'livekit-client'

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  glow: {
    alignItems: 'center',
    backgroundColor: colors.brandSoft,
    borderColor: '#D8D5FF',
    borderRadius: 999,
    borderWidth: 1,
    height: 220,
    justifyContent: 'center',
    width: 220,
  },
  initials: { color: colors.brand, fontSize: 72, fontWeight: '800' },
  visualizer: { height: 150, position: 'absolute', width: 190 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 24 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 8, textAlign: 'center' },
})

function LiveKitHalo() {
  const { audioTrack, state } = useVoiceAssistant()

  return (
    <View style={styles.glow}>
      <BarVisualizer
        barCount={9}
        options={{ barColor: colors.brand, barWidth: 10, maxHeight: 0.9, minHeight: 0.2 }}
        state={state}
        style={styles.visualizer}
        trackRef={audioTrack}
      />
      <Text selectable style={styles.initials}>N</Text>
    </View>
  )
}

export function LiveKitConversationStage({ room }: { room: Room | null }) {
  return (
    <View style={styles.container}>
      {room
        ? (
            <RoomContext.Provider value={room}>
              <LiveKitHalo />
            </RoomContext.Provider>
          )
        : (
            <View style={styles.glow}>
              <Text selectable style={styles.initials}>N</Text>
            </View>
          )}
      <Text selectable style={styles.title}>Nova is ready to talk</Text>
      <Text selectable style={styles.subtitle}>
        Speak naturally. Nova will listen, respond, and stop when you interrupt.
      </Text>
    </View>
  )
}
