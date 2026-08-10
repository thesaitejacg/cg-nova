import { RoomContext, useTrackVolume, useVoiceAssistant } from '@livekit/react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import type { Room } from 'livekit-client'

const styles = StyleSheet.create({
  aura: { alignItems: 'center', height: 360, justifyContent: 'center', width: 360 },
  cloud: { backgroundColor: '#1FD5F9', borderRadius: 999, position: 'absolute' },
  cloudOne: { height: 220, opacity: 0.12, width: 220 },
  cloudTwo: { height: 290, opacity: 0.08, width: 290 },
  cloudThree: { height: 350, opacity: 0.05, width: 350 },
  core: { borderRadius: 999, height: 150, overflow: 'hidden', position: 'absolute', width: 150 },
})

function AgentAudioVisualizerAura() {
  const { audioTrack, state } = useVoiceAssistant()
  const volume = useTrackVolume(audioTrack)
  const pulse = useRef(new Animated.Value(1)).current
  const glow = useRef(new Animated.Value(0.35)).current
  const isSpeaking = state === 'speaking'
  const isActive = isSpeaking || state === 'thinking'

  useEffect(() => {
    const normalizedVolume = Math.min(Math.max(volume, 0), 1)
    const targetScale = isSpeaking
      ? 1.05 + normalizedVolume * 0.25
      : isActive ? 1.04 : 1
    const targetGlow = isSpeaking
      ? 0.45 + normalizedVolume * 0.45
      : isActive ? 0.55 : 0.35

    const animation = Animated.parallel([
      Animated.spring(pulse, { damping: 14, stiffness: 120, toValue: targetScale, useNativeDriver: true }),
      Animated.spring(glow, { damping: 16, stiffness: 120, toValue: targetGlow, useNativeDriver: true }),
    ])
    animation.start()
    return () => animation.stop()
  }, [glow, isActive, isSpeaking, pulse, volume])

  return (
    <View style={styles.aura}>
      <Animated.View style={[styles.cloud, styles.cloudThree, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.cloud, styles.cloudTwo, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.cloud, styles.cloudOne, { opacity: glow, transform: [{ scale: pulse }] }]} />
      <Animated.View style={[styles.core, { transform: [{ scale: pulse }] }]}>
        <LinearGradient
          colors={['#F5FEFF', '#B1F6FF', '#1FD5F9']}
          end={{ x: 0.82, y: 0.9 }}
          start={{ x: 0.12, y: 0.1 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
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
