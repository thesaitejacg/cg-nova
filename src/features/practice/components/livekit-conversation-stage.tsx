import { StyleSheet, Text, View } from 'react-native'

import { colors } from '@/theme/colors'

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
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 24 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 8, textAlign: 'center' },
})

export function LiveKitConversationStage() {
  return (
    <View style={styles.container}>
      <View style={styles.glow}>
        <Text selectable style={styles.initials}>N</Text>
      </View>
      <Text selectable style={styles.title}>Nova is ready to talk</Text>
      <Text selectable style={styles.subtitle}>
        Speak naturally. Nova will listen, respond, and stop when you interrupt.
      </Text>
    </View>
  )
}
