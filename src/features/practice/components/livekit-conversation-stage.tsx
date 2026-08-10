import { BarVisualizer, RoomContext, useVoiceAssistant } from '@livekit/react-native'
import { StyleSheet, View } from 'react-native'

import type { Room } from 'livekit-client'

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  visualizer: { height: 270, width: 270 },
})

function LiveKitVisualizer() {
  const { audioTrack, state } = useVoiceAssistant()

  return (
    <View style={styles.container}>
      <BarVisualizer
        barCount={32}
        options={{
          barColor: '#D9DEFF',
          barWidth: 8,
          maxHeight: 0.92,
          minHeight: 0.14,
        }}
        state={state}
        style={styles.visualizer}
        trackRef={audioTrack}
      />
    </View>
  )
}

export function LiveKitConversationStage({ room }: { room: Room | null }) {
  if (!room)
    return null

  return (
    <RoomContext.Provider value={room}>
      <LiveKitVisualizer />
    </RoomContext.Provider>
  )
}
