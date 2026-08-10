import { RoomContext, useVoiceAssistant } from '@livekit/react-native'
import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import type { Room } from 'livekit-client'

const styles = StyleSheet.create({
  aura: { alignItems: 'center', height: 340, justifyContent: 'center', width: 340 },
  core: { backgroundColor: '#1FD5F9', borderRadius: 999, height: 126, opacity: 0.95, position: 'absolute', width: 126 },
  ring: { borderColor: '#1FD5F9', borderRadius: 999, borderWidth: 2, position: 'absolute' },
  ringOne: { height: 190, width: 190 },
  ringTwo: { height: 260, width: 260 },
  ringThree: { height: 330, width: 330 },
})

function AgentAudioVisualizerAura() {
  const { state } = useVoiceAssistant()
  const pulse = useRef(new Animated.Value(1)).current
  const glow = useRef(new Animated.Value(0.35)).current
  const isActive = state === 'speaking' || state === 'thinking'

  useEffect(() => {
    const animation = isActive
      ? Animated.loop(
          Animated.parallel([
            Animated.sequence([
              Animated.timing(pulse, { duration: 900, easing: Easing.inOut(Easing.ease), toValue: 1.12, useNativeDriver: true }),
              Animated.timing(pulse, { duration: 900, easing: Easing.inOut(Easing.ease), toValue: 1, useNativeDriver: true }),
            ]),
            Animated.sequence([
              Animated.timing(glow, { duration: 900, toValue: 0.75, useNativeDriver: true }),
              Animated.timing(glow, { duration: 900, toValue: 0.35, useNativeDriver: true }),
            ]),
          ]),
        )
      : Animated.parallel([
          Animated.timing(pulse, { duration: 250, toValue: 1, useNativeDriver: true }),
          Animated.timing(glow, { duration: 250, toValue: 0.35, useNativeDriver: true }),
        ])

    animation.start()
    return () => animation.stop()
  }, [glow, isActive, pulse])

  return (
    <View style={styles.aura}>
      <Animated.View style={[styles.ring, styles.ringThree, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.ring, styles.ringTwo, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.ring, styles.ringOne, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.core, { transform: [{ scale: pulse }] }]} />
    </View>
  )
}

export function LiveKitConversationStage({ room }: { room: Room | null }) {
  if (!room)
    return null

  return (
    <RoomContext.Provider value={room}>
      <AgentAudioVisualizerAura />
    </RoomContext.Provider>
  )
}
