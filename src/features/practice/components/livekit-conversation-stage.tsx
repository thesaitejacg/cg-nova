import { RoomContext, useVoiceAssistant } from '@livekit/react-native'
import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'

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
  halo: { borderColor: colors.brand, borderRadius: 999, borderWidth: 2, height: 190, position: 'absolute', width: 190 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 24 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 8, textAlign: 'center' },
})

function LiveKitHalo() {
  const { state } = useVoiceAssistant()
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    const isActive = state === 'speaking' || state === 'thinking'
    const animation = isActive
      ? Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, { duration: 850, toValue: 1.08, useNativeDriver: true }),
            Animated.timing(pulse, { duration: 850, toValue: 1, useNativeDriver: true }),
          ]),
        )
      : Animated.timing(pulse, { duration: 250, toValue: 1, useNativeDriver: true })

    animation.start()
    return () => animation.stop()
  }, [pulse, state])

  return (
    <View style={styles.glow}>
      <Animated.View style={[styles.halo, { opacity: state === 'disconnected' ? 0.35 : 0.8, transform: [{ scale: pulse }] }]} />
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
